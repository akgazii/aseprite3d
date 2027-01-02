"""Turns the Lua code of the extension into JavaScript for LibreSprite.

A Lua table is a T: named fields are plain properties, 1..n live in t.$ and everything else in t.$m (a Map).
nil is undefined, strings stay byte strings. A function that returns several values gives the first one
and leaves the whole list in $r. Functions that wait for a dialog become generators.
"""
import re, sys

KEYWORDS = set("and break do else elseif end false for function goto if in local nil not or repeat return then true until while".split())
TOK = re.compile(r"""
  (?P<ws>\s+)|(?P<com>--\[(?P<ce>=*)\[.*?\](?P=ce)\]|--[^\n]*)|
  (?P<long>\[(?P<le>=*)\[\n?(?P<lbody>.*?)\](?P=le)\])|
  (?P<num>0[xX][0-9a-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|
  (?P<name>[A-Za-z_]\w*)|(?P<str>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|
  (?P<op>\.\.\.|\.\.|==|~=|<=|>=|<<|>>|//|::|[-+*/%^\#&~|<>=(){}\[\];:,.])""", re.X | re.S)

def unescape(s):
    out, i = [], 0
    b = s.encode("utf-8").decode("latin-1")
    simple = {"n": "\n", "t": "\t", "r": "\r", "a": "\a", "b": "\b", "f": "\f", "v": "\v", "\\": "\\", '"': '"', "'": "'", "\n": "\n"}
    while i < len(b):
        c = b[i]
        if c != "\\":
            out.append(c); i += 1; continue
        c = b[i + 1]
        if c in simple: out.append(simple[c]); i += 2
        elif c == "x": out.append(chr(int(b[i + 2:i + 4], 16))); i += 4
        elif c.isdigit():
            m = re.match(r"\d{1,3}", b[i + 1:]); out.append(chr(int(m[0]))); i += 1 + len(m[0])
        elif c == "z":
            i += 2
            while i < len(b) and b[i].isspace(): i += 1
        elif c == "u":
            m = re.match(r"\{([0-9a-fA-F]+)\}", b[i + 2:])
            out.append(chr(int(m[1], 16)).encode("utf-8").decode("latin-1")); i += 2 + len(m[0])
        else: raise SyntaxError("escape " + c)
    return "".join(out)

def lex(src):
    pos, line, toks = 0, 1, []
    while pos < len(src):
        m = TOK.match(src, pos)
        if not m: raise SyntaxError(f"line {line}: {src[pos:pos+20]!r}")
        k, v = m.lastgroup, m[0]
        if m["long"]: toks.append(("str", m["lbody"].encode("utf-8").decode("latin-1"), line))
        elif m["num"]: toks.append(("num", v, line))
        elif m["name"]: toks.append(("kw" if v in KEYWORDS else "name", v, line))
        elif m["str"]: toks.append(("str", unescape(v[1:-1]), line))
        elif m["op"]: toks.append(("op", v, line))
        line += v.count("\n"); pos = m.end()
    toks.append(("eof", "", line))
    return toks

class Node:
    def __init__(self, t, **k): self.t = t; self.__dict__.update(k)

BIN = {"or": (1, 1), "and": (2, 2), "<": (3, 3), ">": (3, 3), "<=": (3, 3), ">=": (3, 3), "~=": (3, 3), "==": (3, 3), "|": (4, 4), "~": (5, 5),
       "&": (6, 6), "<<": (7, 7), ">>": (7, 7), "..": (9, 8), "+": (10, 10), "-": (10, 10), "*": (11, 11), "/": (11, 11), "//": (11, 11), "%": (11, 11), "^": (14, 13)}

class Parser:
    def __init__(self, src): self.toks = lex(src); self.i = 0
    def peek(self, v): t = self.toks[self.i]; return t[1] == v and t[0] in ("kw", "op")
    def take(self, v):
        if self.peek(v): self.i += 1; return True
        return False
    def need(self, v):
        if not self.take(v): t = self.toks[self.i]; raise SyntaxError(f"line {t[2]}: wanted {v}, got {t[1]!r}")
    def name(self):
        t = self.toks[self.i]
        if t[0] != "name": raise SyntaxError(f"line {t[2]}: wanted a name, got {t[1]!r}")
        self.i += 1; return t[1]
    def block(self):
        out = []
        while True:
            t = self.toks[self.i]
            if t[0] == "eof" or t[0] == "kw" and t[1] in ("end", "else", "elseif", "until"): return out
            if self.take(";"): continue
            if self.take("return"):
                ex = []
                t = self.toks[self.i]
                if not (t[0] == "eof" or t[1] == ";" or t[0] == "kw" and t[1] in ("end", "else", "elseif", "until")): ex = self.exprs()
                self.take(";"); out.append(Node("return", e=ex)); return out
            s = self.stat(); s.line = t[2]; out.append(s)
    def stat(self):
        if self.take("if"):
            arms = [(self.expr(), (self.need("then"), self.block())[1])]; other = None
            while True:
                if self.take("elseif"): c = self.expr(); self.need("then"); arms.append((c, self.block()))
                elif self.take("else"): other = self.block(); self.need("end"); break
                else: self.need("end"); break
            return Node("if", arms=arms, other=other)
        if self.take("while"): c = self.expr(); self.need("do"); b = self.block(); self.need("end"); return Node("while", c=c, b=b)
        if self.take("do"): b = self.block(); self.need("end"); return Node("do", b=b)
        if self.take("repeat"): b = self.block(); self.need("until"); return Node("repeat", b=b, c=self.expr())
        if self.take("break"): return Node("break")
        if self.take("goto"): return Node("goto", n=self.name())
        if self.take("::"): n = self.name(); self.need("::"); return Node("label", n=n)
        if self.take("for"):
            names = [self.name()]
            if self.take("="):
                a = self.expr(); self.need(","); b = self.expr(); s = self.expr() if self.take(",") else None
                self.need("do"); body = self.block(); self.need("end")
                return Node("fornum", v=names[0], a=a, to=b, s=s, b=body)
            while self.take(","): names.append(self.name())
            self.need("in"); e = self.exprs(); self.need("do"); body = self.block(); self.need("end")
            return Node("forin", v=names, e=e, b=body)
        if self.take("function"):
            n = Node("name", n=self.name())
            while self.take("."): n = Node("index", o=n, k=Node("str", v=self.name()))
            return Node("assign", l=[n], e=[self.func(fname(n))])
        if self.take("local"):
            if self.take("function"): n = self.name(); return Node("localfn", n=n, f=self.func(n))
            names = [self.name()]
            if self.take("<"): self.name(); self.need(">")
            while self.take(","): names.append(self.name())
            return Node("local", v=names, e=self.exprs() if self.take("=") else [])
        e = self.suffixed()
        if self.peek("=") or self.peek(","):
            l = [e]
            while self.take(","): l.append(self.suffixed())
            self.need("="); return Node("assign", l=l, e=self.exprs())
        if e.t not in ("call", "method"): raise SyntaxError(f"line {self.toks[self.i][2]}: not a statement")
        return Node("callstat", e=e)
    def exprs(self):
        out = [self.expr()]
        while self.take(","): out.append(self.expr())
        return out
    def func(self, n=None):
        self.need("("); ps, va = [], False
        while not self.take(")"):
            if self.take("..."): va = True
            else: ps.append(self.name())
            self.take(",")
        b = self.block(); self.need("end")
        return Node("func", p=ps, va=va, b=b, n=n)
    def primary(self):
        if self.take("("): e = self.expr(); self.need(")"); return Node("paren", e=e)
        return Node("name", n=self.name())
    def suffixed(self):
        e = self.primary()
        while True:
            t = self.toks[self.i]
            if self.take("."): e = Node("index", o=e, k=Node("str", v=self.name()))
            elif self.take("["): k = self.expr(); self.need("]"); e = Node("index", o=e, k=k)
            elif self.take(":"): n = self.name(); e = Node("method", o=e, n=n, a=self.args(), line=t[2])
            elif t[0] == "str" or t[1] in ("(", "{") and t[0] == "op": e = Node("call", f=e, a=self.args(), line=t[2])
            else: return e
    def args(self):
        t = self.toks[self.i]
        if t[0] == "str": self.i += 1; return [Node("str", v=t[1])]
        if self.peek("{"): return [self.table()]
        self.need("(")
        if self.take(")"): return []
        a = self.exprs(); self.need(")"); return a
    def table(self):
        self.need("{"); items = []
        while not self.take("}"):
            t, t2 = self.toks[self.i], self.toks[self.i + 1]
            if self.take("["): k = self.expr(); self.need("]"); self.need("="); items.append((k, self.expr()))
            elif t[0] == "name" and t2[1] == "=" and t2[0] == "op": self.i += 2; items.append((Node("str", v=t[1]), self.expr()))
            else: items.append((None, self.expr()))
            if not self.take(","): self.take(";")
        return Node("table", i=items)
    def simple(self):
        t = self.toks[self.i]
        if t[0] == "num": self.i += 1; return Node("num", v=t[1])
        if t[0] == "str": self.i += 1; return Node("str", v=t[1])
        for k in ("nil", "true", "false", "..."):
            if self.take(k): return Node(k)
        if self.peek("{"): return self.table()
        if self.take("function"): return self.func()
        return self.suffixed()
    def expr(self, limit=0):
        t = self.toks[self.i]
        if t[1] in ("not", "-", "#", "~") and t[0] in ("kw", "op"): self.i += 1; e = Node("un", op=t[1], e=self.expr(12))
        else: e = self.simple()
        while True:
            t = self.toks[self.i]
            p = BIN.get(t[1]) if t[0] in ("kw", "op") else None
            if not p or p[0] <= limit: return e
            self.i += 1; e = Node("bin", op=t[1], a=e, b=self.expr(p[1]))

def fname(e): return e.n if e.t == "name" else e.k.v if e.t == "index" and e.k.t == "str" else None

def walk(x, fn, parent=None):
    if isinstance(x, Node):
        fn(x, parent)
        for v in x.__dict__.values(): walk(v, fn, x)
    elif isinstance(x, (list, tuple)):
        for v in x: walk(v, fn, parent)

RESERVED = set("""abstract arguments await boolean byte case catch char class const continue debugger default delete double enum eval export extends final
 finally float function implements import instanceof int interface let long native new null package private protected public short static super switch
 synchronized this throw throws transient try typeof var void volatile with yield undefined NaN Infinity Object Array Map Set String Number Math T G S K C
 app storage view globalThis JSON Symbol""".split())
STRING_METHODS = {"format", "sub", "rep", "find", "gsub", "byte", "upper", "lower", "match", "gmatch", "len", "reverse"}
STD_MULTI = {"gsub", "find", "match", "pcall", "select", "unpack", "byte", "next", "load", "open", "len", "gmatch", "read"}
STD = {"type", "tostring", "tonumber", "pairs", "ipairs", "next", "pcall", "error", "select", "setmetatable", "load", "dofile", "print", "assert", "math", "string", "table", "utf8", "io", "os"}

class World:
    """what is known about the functions of all files together, by name"""
    def __init__(self, files):
        trees = list(files.values())
        for name, t in files.items(): walk(t, lambda x, p: setattr(x, "file", name))
        self.multi, self.blocking, self.values = set(STD_MULTI), set(), set()
        self.defs = []      # (name, func)
        def see(x, parent):
            if x.t == "localfn": x.f.where = x.file + ":" + x.n; self.defs.append((x.n, x.f))
            elif x.t in ("assign", "local"):
                names = [fname(l) for l in x.l] if x.t == "assign" else x.v
                for i, (n, e) in enumerate(zip(names, x.e)):
                    if e.t == "func": e.n = n; e.where = "." + str(n) if x.t == "assign" and x.l[i].t == "index" else x.file + ":" + str(n); self.defs.append((n, e))
            elif x.t == "table":
                for k, e in x.i:
                    if e.t == "func" and k and k.t == "str": e.n = k.v; e.where = "." + k.v; self.defs.append((k.v, e))
            n = fname(x) if x.t in ("name", "index") else None
            if n and not (parent and parent.t == "call" and parent.f is x) and not (parent and parent.t == "assign" and x in parent.l): self.values.add(n)
        for t in trees: walk(t, see)
        for t in trees: walk(t, lambda x, p: self.defs.append((None, x)) if x.t == "func" and not x.n else None)
        self.own = {n for n, _ in self.defs if n}
        names = set(self.own)
        changed = True
        while changed:
            changed = False
            for n, f in self.defs:
                if not getattr(f, "blocking", False) and self.waits(f.b):
                    f.blocking = True; changed = True
                    if n: self.blocking.add(f.where)
                if n and n not in self.multi and any(len(r) > 1 or r and self.is_multi(r[-1]) for r in returns(f.b)):
                    self.multi.add(n); changed = True
        for n, f in self.defs: f.clears = n is None or n in self.multi or n in self.values
    def waits(self, b):
        found = []
        def see(x):
            if isinstance(x, Node):
                if x.t == "func": return
                if x.t in ("call", "method") and self.is_wait(x): found.append(x)
                for v in x.__dict__.values(): see(v)
            elif isinstance(x, (list, tuple)):
                for v in x: see(v)
        see(b); return bool(found)
    def is_wait(self, c):
        if c.t == "method": return c.n == "show" and not c.a
        n = fname(c.f)
        if n == "alert": return c.a[0].t == "table" and any(k and k.t == "str" and k.v == "buttons" for k, _ in c.a[0].i)
        return (c.file + ":" + n if c.f.t == "name" else "." + str(n)) in self.blocking
    def is_multi(self, e):
        if e.t == "...": return True
        if e.t == "method": return e.n in STRING_METHODS and e.n in self.multi or e.n in ("read", "lines")
        if e.t == "call": n = fname(e.f); return n is None or n in self.multi or n not in self.own and not is_std(e.f)
        return False

def is_std(f):
    if f.t == "name": return f.n in STD or f.n[0].isupper()
    while f.t == "index": f = f.o
    return f.t == "name" and f.n in ("math", "string", "table", "utf8", "io", "os", "app")

def returns(b):
    out = []
    def see(x):
        if isinstance(x, Node):
            if x.t == "func": return
            if x.t == "return": out.append(x.e)
            for v in x.__dict__.values(): see(v)
        elif isinstance(x, (list, tuple)):
            for v in x: see(v)
    see(b); return out

def js(s):
    out = ['"']
    for c in s:
        o = ord(c)
        if c in '"\\': out.append("\\" + c)
        elif c == "\n": out.append("\\n")
        elif o < 32 or 127 <= o < 161 or o == 173: out.append("\\x%02x" % o)
        else: out.append(c)
    return "".join(out) + '"'

class Gen:
    def __init__(self, world, fileid):
        self.w, self.id, self.count, self.scopes, self.fn = world, fileid, {}, [{}], []
    # names
    def declare(self, n):
        k = self.count.get(n, 0); self.count[n] = k + 1
        j = n if n != "_" else "_"
        if k or n in RESERVED or n in STD: j = f"{n}${k}"
        self.scopes[-1][n] = j; return j
    def lookup(self, n):
        for s in reversed(self.scopes):
            if n in s: return s[n]
        return "$L." + n
    def temp(self):
        f = self.fn[-1]; f["temps"] += 1; return f"$t{f['temps']}"
    # expressions
    def kind(self, e):
        t = e.t
        if t == "paren": return self.kind(e.e)
        if t in ("num", "str", "table", "func"): return t
        if t in ("true", "false"): return "bool"
        if t == "un": return {"not": "bool"}.get(e.op, "num")
        if t == "bin":
            if e.op in ("==", "~=", "<", ">", "<=", ">="): return "bool"
            if e.op == "..": return "str"
            if e.op in ("and", "or"):
                a, b = self.kind(e.a), self.kind(e.b)
                return a if a == b else None
            return "num"
        if t == "call" and e.f.t == "index" and e.f.o.t == "name" and e.f.o.n == "math" and self.lookup("math") == "$L.math" and fname(e.f) not in ("type", "tointeger"): return "num"
        if t == "call" and e.f.t == "name" and e.f.n == "tostring": return "str"
        return None
    def truthy(self, e): return self.kind(e) in ("num", "str", "table", "func") or e.t == "true"
    def cond(self, e):
        if e.t == "paren": return self.cond(e.e)
        if e.t == "nil": return "false"
        if e.t == "un" and e.op == "not": return "!" + self.cond(e.e)
        if e.t == "bin" and e.op in ("and", "or"): return f"({self.cond(e.a)}{'&&' if e.op == 'and' else '||'}{self.cond(e.b)})"
        k = self.kind(e)
        if k == "bool": return self.ex(e)
        if self.truthy(e): return f"({self.ex(e)},true)"
        t = self.temp(); return f"(({t}={self.ex(e)})!==undefined&&{t}!==false)"
    def s(self, e):
        k = self.kind(e)
        return self.ex(e) if k == "str" else f"$str({self.ex(e)})"
    def ex(self, e):
        t = e.t
        if t == "nil": return "undefined"
        if t in ("true", "false"): return t
        if t == "num": return e.v
        if t == "str": return js(e.v)
        if t == "...": return "$v[0]"
        if t == "paren": return "(" + self.ex(e.e) + ")"
        if t == "name": return self.lookup(e.n)
        if t == "func": return self.func(e)
        if t == "table": return self.table(e)
        if t == "index":
            o = self.ex(e.o)
            if e.k.t == "str": return f"{o}.{e.k.v}" if re.fullmatch(r"[A-Za-z_]\w*", e.k.v) else f"{o}[{js(e.k.v)}]"
            if e.k.t == "num" and e.k.v.isdigit() and 1 <= int(e.k.v) <= 64: return f"{o}.$[{e.k.v}]"
            return f"$G({o},{self.ex(e.k)})"
        if t in ("call", "method"): return self.call(e)
        if t == "un":
            if e.op == "not": return "!" + self.cond(e.e)
            if e.op == "#": return f"$N({self.ex(e.e)})"
            if e.op == "~": return f"(~{self.ex(e.e)}>>>0)"
            return f"(-{self.ex(e.e)})"
        op, a, b = e.op, e.a, e.b
        if op == "and":
            if self.kind(a) == "bool": return f"({self.cond(a)}&&{self.ex(b)})"
            if a.t == "bin" and a.op == "and" or a.t == "un": 
                pass
            x = self.temp(); return f"(({x}={self.ex(a)})===undefined||{x}===false?{x}:{self.ex(b)})"
        if op == "or":
            if a.t == "bin" and a.op == "and" and self.truthy(a.b): return f"({self.cond(a.a)}?{self.ex(a.b)}:{self.ex(b)})"
            if self.kind(a) == "bool": return f"({self.cond(a)}||{self.ex(b)})"
            x = self.temp(); return f"(({x}={self.ex(a)})===undefined||{x}===false?{self.ex(b)}:{x})"
        if op == "..": return f"({self.s(a)}+{self.s(b)})"
        x, y = self.ex(a), self.ex(b)
        if op == "==": return f"({x}==={y})"
        if op == "~=": return f"({x}!=={y})"
        if op == "//": return f"Math.floor({x}/{y})"
        if op == "%": return f"$mod({x},{y})"
        if op == "^": return f"Math.pow({x},{y})"
        if op in "&|": return f"(({x}{op}{y})>>>0)"
        if op == "~": return f"(({x}^{y})>>>0)"
        if op == ">>": return f"({x}>>>{y})"
        if op == "<<": return f"(({x}<<{y})>>>0)"
        return f"({x}{op}{y})"
    def multi(self, e):
        if e.t == "...": return "...$v"
        if e.t == "call" and e.f.t == "name" and e.f.n == "select" and e.a[0].t == "num" and e.a[1].t == "...": return f"...$v.slice({int(e.a[0].v) - 1})"
        if self.w.is_multi(e): return f"...$X({self.ex(e)})"
        return self.ex(e)
    def list(self, es): return ",".join([self.ex(e) for e in es[:-1]] + [self.multi(es[-1])]) if es else ""
    def call(self, e):
        w = self.w.is_wait(e)
        if w and not self.fn[-1]["gen"]: raise SyntaxError(f"{self.id}:{e.line}: waits outside a generator")
        y = "(yield* " if w else ""
        z = ")" if w else ""
        if e.t == "method":
            o = self.ex(e.o)
            if e.n in STRING_METHODS: return f"$S.{e.n}({', '.join(x for x in [o, self.list(e.a)] if x)})"
            return f"{y}{o}.{e.n}({self.list(e.a)}){z}"
        if e.f.t == "name" and self.lookup(e.f.n) == "$L.select" and e.a[1].t == "...":
            return "$v.length" if e.a[0].t == "str" else f"$v[{self.ex(e.a[0])}-1]"
        if e.f.t == "index" and e.f.o.t == "name" and self.lookup(e.f.o.n) == "$L.math" and e.f.k.v in ("floor", "ceil", "abs", "min", "max", "sin", "cos", "tan", "sqrt", "exp"):
            return f"Math.{e.f.k.v}({self.list(e.a)})"
        f = self.ex(e.f)
        if e.f.t in ("func", "paren"): f = f"({f})"
        return f"{y}{f}({self.list(e.a)}){z}"
    def table(self, e):
        arr, named, rest, tail = [], [], [], False
        for i, (k, v) in enumerate(e.i):
            if k is None: arr.append(self.multi(v) if i == len(e.i) - 1 else self.ex(v))
            elif k.t == "str" and re.fullmatch(r"[A-Za-z_]\w*", k.v): named.append((k.v, self.ex(v)))
            else: rest.append((self.ex(k), self.ex(v)))
        out = f"new T([,{','.join(arr)}])" if arr else "new T()"
        if arr: out = out.replace("[,", "[undefined,", 1)
        if rest or named and self.id in ("lang",): 
            return f"$tab({out},[{','.join(f'[{js(k)},{v}]' for k, v in named)}{',' if named and rest else ''}{','.join(f'[{k},{v}]' for k, v in rest)}])"
        if named: return f"$set({out},{{{','.join(f'{k}:{v}' for k, v in named)}}})"
        return out
    def func(self, f):
        self.scopes.append({}); gen = getattr(f, "blocking", False)
        self.fn.append({"temps": 0, "gen": gen, "clears": f.clears, "f": f})
        ps = [self.declare(p) for p in f.p] + (["...$v"] if f.va else [])
        body = self.block(f.b)
        if f.clears and not (f.b and f.b[-1].t == "return"): body += "$r=undefined;"
        n = self.fn.pop()["temps"]; self.scopes.pop()
        if n: body = "let " + ",".join(f"$t{i+1}" for i in range(n)) + ";\n" + body
        return f"function{'*' if gen else ''}({','.join(ps)}){{{body}}}"
    # statements
    def block(self, b, scope=True):
        if scope: self.scopes.append({})
        label = next((i for i, s in enumerate(b) if s.t == "label"), None)
        out = []
        for i, s in enumerate(b):
            if s.t == "label": out.append("}\n"); continue
            out.append(self.stat(s) + "\n")
        if label is not None: out.insert(0, b[label].n + "$l:{\n")
        if scope: self.scopes.pop()
        return "".join(out)
    def store(self, l, v):
        if l.t == "name":
            n = self.lookup(l.n)
            return f"{n}={v};"
        if l.k.t == "str": return f"{self.ex(l)}={v};"
        return f"$S_({self.ex(l.o)},{self.ex(l.k)},{v});"
    def stat(self, s): return getattr(self, "s_" + s.t)(s)
    def s_callstat(self, s): return self.ex(s.e) + ";"
    def s_do(self, s): return "{" + self.block(s.b) + "}"
    def s_break(self, s): return "break;"
    def s_goto(self, s): return f"break {s.n}$l;"
    def s_if(self, s):
        out = "else ".join(f"if({self.cond(c)}){{{self.block(b)}}}" for c, b in s.arms)
        return out + (f"else{{{self.block(s.other)}}}" if s.other else "")
    def s_while(self, s): return f"while({self.cond(s.c)}){{{self.block(s.b)}}}"
    def s_repeat(self, s):
        self.scopes.append({}); b = self.block(s.b, False); c = self.cond(s.c); self.scopes.pop()
        return f"for(;;){{{b}if({c})break;}}"
    def s_return(self, s):
        f = self.fn[-1]
        if not s.e: return "{$r=undefined;return;}" if f["clears"] else "return;"
        if len(s.e) == 1 and not (s.e[0].t == "..."):
            e = s.e[0]
            if not f["clears"] or self.w.is_multi(e): return f"return {self.ex(e)};"
            t = self.temp(); return f"return({t}={self.ex(e)},$r=undefined,{t});"
        return f"return($r=[{self.list(s.e)}])[0];"
    def s_localfn(self, s): n = self.declare(s.n); return f"let {n}={self.func(s.f)};"
    def values(self, names, es):
        """js for the values, one for each name, and code that has to run before"""
        if es and self.w.is_multi(es[-1]) and len(names) > len(es):
            t = self.temp(); k = len(es) - 1
            first = [self.ex(e) for e in es[:-1]]
            return first + [f"({t}=[{self.multi(es[-1])}])[0]"] + [f"{t}[{i}]" for i in range(1, len(names) - k)]
        vs = [self.ex(e) for e in es]
        return vs + ["undefined"] * (len(names) - len(vs))
    def s_local(self, s):
        vs = self.values(s.v, s.e)
        extra = "".join(v + ";" for v in vs[len(s.v):])
        ns = [self.declare(n) for n in s.v]
        out, seen = [], set()
        for n, v in zip(ns, vs): out.append(n if v == "undefined" else f"{n}={v}")
        return "let " + ",".join(out) + ";" + extra
    def s_assign(self, s):
        if len(s.l) == 1 and len(s.e) == 1:
            l, e = s.l[0], s.e[0]
            if l.t == "index" and l.k.t == "bin" and l.k.op == "+" and l.k.b.t == "num" and l.k.b.v == "1" and l.k.a.t == "un" and l.k.a.op == "#" and self.ex(l.k.a.e) == self.ex(l.o) and l.o.t in ("name", "index"):
                return f"$P({self.ex(l.o)},{self.ex(e)});"
            return self.store(l, self.ex(e))
        vs = self.values(s.l, s.e); out, ts = [], []
        for v in vs:
            t = self.temp(); out.append(f"{t}={v};"); ts.append(t)
        return "".join(out) + "".join(self.store(l, t) for l, t in zip(s.l, ts))
    def assigned(self, n, b):
        hit = []
        walk(b, lambda x, p: hit.append(1) if x.t == "assign" and any(l.t == "name" and l.n == n for l in x.l) else None)
        return bool(hit)
    def s_fornum(self, s):
        a, to = self.ex(s.a), self.ex(s.to); st = s.s
        step = float(st.v) if st and st.t == "num" else -float(st.e.v) if st and st.t == "un" and st.e.t == "num" else 1 if not st else None
        sv = self.ex(st) if st else "1"
        self.scopes.append({}); v = self.declare(s.v); i = v if not self.assigned(s.v, s.b) else v + "$i"
        body = self.block(s.b); self.scopes.pop()
        e = v + "$e"
        head = "" if i == v else f"let {v}={i};"
        test = f"{i}<={e}" if step and step > 0 else f"{i}>={e}" if step else f"({v}$s>0?{i}<={e}:{i}>={e})"
        inc = f"{i}++" if step == 1 else f"{i}+={sv if step else v + '$s'}"
        more = "" if step else f",{v}$s={sv}"
        return f"for(let {i}={a},{e}={to}{more};{test};{inc}){{{head}{body}}}"
    def s_forin(self, s):
        c = s.e[0]; u = f"$i{self.count.setdefault('$i', 0)}"; self.count["$i"] += 1
        std = c.t == "call" and c.f.t == "name" and self.lookup(c.f.n)
        if std in ("$L.ipairs", "$L.pairs"):
            src = self.ex(c.a[0]); self.scopes.append({}); ns = [self.declare(n) for n in s.v]; body = self.block(s.b); self.scopes.pop()
            val = ns[1] if len(ns) > 1 else u + "v"
            if std == "$L.ipairs":
                return f"{{const {u}a={src}.$;if({u}a!==undefined)for(let {u}=1;;{u}++){{let {val}={u}a[{u}];if({val}===undefined)break;let {ns[0]}={u};{body}}}}}"
            return f"{{const {u}t={src};for(const {u} of $K({u}t)){{let {val}=$G({u}t,{u});if({val}===undefined)continue;let {ns[0]}={u};{body}}}}}"
        src = self.list(s.e); self.scopes.append({}); ns = [self.declare(n) for n in s.v]; body = self.block(s.b); self.scopes.pop()
        return f"{{const {u}=[{src}];for(let {u}c={u}[2];;){{$r=undefined;const {u}r=$X({u}[0]({u}[1],{u}c));{u}c={u}r[0];if({u}c===undefined)break;let " + ",".join(f"{n}={u}r[{i}]" for i, n in enumerate(ns)) + f";{body}}}}}"
    def module(self, tree):
        f = Node("func", p=[], va=False, b=tree, n=None); f.clears = False
        return self.func(f)

def convert(files):
    """{id: lua source} -> {id: js function expression}, the world"""
    trees = {k: Parser(v).block() for k, v in files.items()}
    w = World(trees)
    return {k: Gen(w, k).module(t) for k, t in trees.items()}, w

if __name__ == "__main__":
    import pathlib
    ext = pathlib.Path(__file__).resolve().parents[2] / "ext"
    files = {"plugin": (ext / "plugin.lua").read_text("utf-8")}
    for p in sorted((ext / "src").glob("*.lua")): files[p.stem] = p.read_text("utf-8")
    out, w = convert(files)
    print("multi", sorted(w.multi)); print("blocking", sorted(w.blocking)); print({k: len(v) for k, v in out.items()})
