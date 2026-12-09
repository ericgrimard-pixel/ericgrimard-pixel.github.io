#!/usr/bin/env python3
"""Minimal reader for R .RData (RDX2/RDX3, XDR) holding data.frames of int / double /
logical / factor / character columns. Standard library only. Writes one CSV per data.frame.
Usage: python3 -I rdata_read.py IN.RData OUTDIR"""
import sys, gzip, bz2, lzma, struct, csv, os, math

NA_INT = -2147483648

def opener(p):
    b = open(p, 'rb').read(6)
    if b[:2] == b'\x1f\x8b': return gzip.open(p, 'rb')
    if b[:3] == b'BZh': return bz2.open(p, 'rb')
    if b[:6] == b'\xfd7zXZ\x00': return lzma.open(p, 'rb')
    return open(p, 'rb')

class R:
    def __init__(self, data):
        self.d = data; self.i = 0; self.refs = []
    def int(self):
        v = struct.unpack_from('>i', self.d, self.i)[0]; self.i += 4; return v
    def dbl(self, n):
        v = struct.unpack_from('>%dd' % n, self.d, self.i); self.i += 8 * n; return v
    def ints(self, n):
        v = struct.unpack_from('>%di' % n, self.d, self.i); self.i += 4 * n; return v
    def raw(self, n):
        v = self.d[self.i:self.i + n]; self.i += n; return v

    def item(self):
        flags = self.int()
        t = flags & 0xFF
        has_attr = bool(flags & (1 << 9)); has_tag = bool(flags & (1 << 10))
        if t == 254: return None                       # NILVALUE
        if t == 242: return None                       # EMPTYENV
        if t == 241: return None                       # BASEENV
        if t == 253: return None                       # GLOBALENV
        if t == 251: return ('MISSINGARG',)
        if t == 252: return None                       # UNBOUNDVALUE
        if t == 255:                                   # REFSXP
            idx = flags >> 8
            if idx == 0: idx = self.int()
            return self.refs[idx - 1]
        if t == 1:                                     # SYMSXP
            s = self.item(); self.refs.append(s); return s
        if t == 9:                                     # CHARSXP
            n = self.int()
            return None if n == -1 else self.raw(n).decode('utf-8', 'replace')
        if t in (2, 17, 6, 5):                         # LISTSXP pairlist / attr list
            out = []
            while True:
                attr = self.item() if has_attr else None
                tag = self.item() if has_tag else None
                val = self.item()
                out.append((tag, val))
                flags = self.int(); t2 = flags & 0xFF
                if t2 == 254: break
                if t2 not in (2, 17, 6, 5): raise ValueError('pairlist continuation %d' % t2)
                has_attr = bool(flags & (1 << 9)); has_tag = bool(flags & (1 << 10))
            return ('PAIRLIST', out)
        if t in (10, 13):                              # LGLSXP, INTSXP
            n = self.int(); v = list(self.ints(n))
        elif t == 14:                                  # REALSXP
            n = self.int(); v = list(self.dbl(n))
        elif t == 16:                                  # STRSXP
            n = self.int(); v = [self.item() for _ in range(n)]
        elif t == 19:                                  # VECSXP
            n = self.int(); v = [self.item() for _ in range(n)]
        elif t == 238:                                 # ALTREP
            info = self.item(); state = self.item(); attr = self.item()
            cls = info[1][0][1] if isinstance(info, tuple) else info
            name = cls if isinstance(cls, str) else str(cls)
            if name == 'compact_intseq':
                n, start, step = state[0], state[1], state[2]
                v = [int(start + k * step) for k in range(int(n))]
            elif name == 'compact_realseq':
                n, start, step = state[0], state[1], state[2]
                v = [start + k * step for k in range(int(n))]
            elif name in ('wrap_integer', 'wrap_real', 'wrap_string', 'wrap_logical'):
                v = state[0]['v'] if isinstance(state[0], dict) else state[0]
            elif name == 'deferred_string':
                v = [str(x) for x in (state[0]['v'] if isinstance(state[0], dict) else state[0])]
            else:
                raise ValueError('ALTREP ' + name)
            obj = {'t': 'ALT', 'v': v}
            if attr: obj['attr'] = dict((k, x) for k, x in attr[1])
            return obj
        else:
            raise ValueError('type %d at %d' % (t, self.i))
        obj = {'t': t, 'v': v}
        if has_attr:
            a = self.item(); obj['attr'] = dict((k, x) for k, x in a[1])
        return obj

def load(path):
    with opener(path) as f: d = f.read()
    if d[:5] not in (b'RDX2\n', b'RDX3\n'): raise ValueError('not RData')
    r = R(d[5:]); r.raw(2)                              # 'X\n'
    ver = r.int(); r.int(); r.int()
    if ver == 3: n = r.int(); r.raw(n)
    top = r.item()
    return top

def column(obj):
    v = obj['v']; attr = obj.get('attr', {})
    lv = attr.get('levels')
    if lv is not None:
        L = lv['v']; return [None if x == NA_INT else L[x - 1] for x in v]
    if obj['t'] in (13, 10):
        return [None if x == NA_INT else x for x in v]
    if obj['t'] == 14:
        return [None if (isinstance(x, float) and math.isnan(x)) else x for x in v]
    return v

def main():
    src, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    for name, df in load(src)[1]:
        names = df['attr']['names']['v']
        cols = [column(c) for c in df['v']]
        p = os.path.join(out, name + '.csv')
        with open(p, 'w', newline='') as f:
            w = csv.writer(f); w.writerow(names)
            for row in zip(*cols):
                w.writerow(['' if x is None else (int(x) if isinstance(x, float) and x.is_integer() else x) for x in row])
        print(name, len(cols[0]), 'rows', len(names), 'cols ->', p)

if __name__ == '__main__':
    main()
