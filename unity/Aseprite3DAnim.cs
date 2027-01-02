using System;
using System.Collections.Generic;
using UnityEngine;

// Plays the .json made with File > Export Animation on the .obj exported from the same model.
// Put it on the model, drop the .json on "file", then Play("walk").
// If you painted on frames, put the exported _paint .png files in "paint".
// If your own code decides the time (a reload bar for example) call Sample("reload", seconds) instead.
public class Aseprite3DAnim : MonoBehaviour
{
    [Serializable] class Key { public float f; public float[] p, r, s; public string e; }
    [Serializable] class Track { public string part; public Key[] keys; }
    [Serializable] class Paint { public float f; public string tex; }
    [Serializable] class Anim { public string name; public float fps; public int frames; public bool loop; public Paint[] paint; public Track[] tracks; }
    [Serializable] class Part { public string name, parent; public float[] origin; }
    [Serializable] class Data { public Part[] parts; public Anim[] anims; }

    struct Pose { public Vector3 p, s; public Quaternion r; }
    class Bone { public Transform t; public int parent; public Vector3 origin, pos, scale; public Quaternion rot; public Pose pose, from; }

    public TextAsset file;
    public string playOnStart = "";
    public float speed = 1f;
    public Texture2D[] paint;

    readonly List<Bone> bones = new List<Bone>();
    readonly Dictionary<string, int> index = new Dictionary<string, int>();
    readonly Dictionary<string, Anim> anims = new Dictionary<string, Anim>();
    Anim current;
    float time, fade, fadeLength;
    Texture2D painted;
    MaterialPropertyBlock block;

    public bool Playing => current != null;
    public string Current => current?.name;
    public float Length(string anim) => Ready() && anims.TryGetValue(anim, out var a) ? Seconds(a) : 0f;

    void Start()
    {
        if (Ready() && playOnStart != "") Play(playOnStart);
    }

    bool Ready()
    {
        if (bones.Count == 0 && file != null) Load(file.text);
        return bones.Count > 0;
    }

    public void Load(string json)
    {
        bones.Clear(); index.Clear(); anims.Clear(); current = null;
        var all = GetComponentsInChildren<Transform>(true);
        var data = JsonUtility.FromJson<Data>(json);
        foreach (var part in data.parts) // parents always come first
        {
            var b = new Bone { origin = Flip(part.origin), parent = -1, pose = Rest(), from = Rest() };
            foreach (var t in all) if (t != transform && t.name == part.name) { b.t = t; break; }
            // an .obj with a single part is imported without a child
            if (b.t == null && data.parts.Length == 1) b.t = transform;
            if (b.t == null) Debug.LogWarning($"Aseprite3DAnim: no part called {part.name}", this);
            if (index.TryGetValue(part.parent, out int p)) b.parent = p;
            index[part.name] = bones.Count;
            bones.Add(b);
        }
        foreach (var a in data.anims) anims[a.name] = a;
    }

    public void Play(string anim, float fadeSeconds = 0f)
    {
        if (!Ready() || !anims.TryGetValue(anim, out var a)) { Debug.LogWarning($"Aseprite3DAnim: no animation called {anim}", this); return; }
        foreach (var b in bones) b.from = b.pose;
        fade = fadeLength = fadeSeconds;
        current = a;
        time = 0f;
        Evaluate(a, 0f);
        Apply();
    }

    public void Stop() => current = null;

    public void Sample(string anim, float seconds)
    {
        if (!Ready() || !anims.TryGetValue(anim, out var a)) return;
        current = null;
        fade = 0f;
        Evaluate(a, seconds);
        Apply();
    }

    void LateUpdate()
    {
        if (current == null) return;
        time += Time.deltaTime * speed;
        fade -= Time.deltaTime;
        var a = current;
        if (!a.loop && time >= Seconds(a) && fade <= 0f) current = null;
        Evaluate(a, time);
        Apply();
    }

    static float Seconds(Anim a) => (a.loop ? a.frames : a.frames - 1) / a.fps;

    void Evaluate(Anim a, float seconds)
    {
        float f = seconds * a.fps;
        f = 1f + (a.loop ? Mathf.Repeat(f, a.frames) : Mathf.Clamp(f, 0f, a.frames - 1));
        foreach (var b in bones) b.pose = Rest();
        foreach (var t in a.tracks) if (index.TryGetValue(t.part, out int i)) bones[i].pose = Sample(a, t.keys, f);
        Texture2D now = null;
        if (a.paint != null && paint != null)
            foreach (var k in a.paint) if (k.f <= f) now = Array.Find(paint, t => t != null && t.name == k.tex);
        ShowPaint(now);
        if (fade > 0f && fadeLength > 0f)
        {
            float k = Mathf.SmoothStep(0f, 1f, 1f - fade / fadeLength);
            foreach (var b in bones)
            {
                b.pose.p = Vector3.Lerp(b.from.p, b.pose.p, k);
                b.pose.s = Vector3.Lerp(b.from.s, b.pose.s, k);
                b.pose.r = Quaternion.Slerp(b.from.r, b.pose.r, k);
            }
        }
    }

    // null: the texture of the material
    void ShowPaint(Texture2D tex)
    {
        if (tex == painted) return;
        painted = tex;
        block ??= new MaterialPropertyBlock();
        block.Clear();
        if (tex != null)
        {
            block.SetTexture("_BaseMap", tex);
            block.SetTexture("_MainTex", tex);
        }
        foreach (var r in GetComponentsInChildren<Renderer>(true)) r.SetPropertyBlock(tex != null ? block : null);
    }

    void Apply()
    {
        foreach (var b in bones)
        {
            b.rot = b.pose.r;
            b.scale = b.pose.s;
            b.pos = b.origin + b.pose.p - b.rot * Vector3.Scale(b.scale, b.origin);
            if (b.parent >= 0)
            {
                var p = bones[b.parent];
                b.pos = p.pos + p.rot * Vector3.Scale(p.scale, b.pos);
                b.rot = p.rot * b.rot;
                b.scale = Vector3.Scale(p.scale, b.scale);
            }
            if (b.t == null) continue;
            b.t.localPosition = b.pos;
            b.t.localRotation = b.rot;
            b.t.localScale = b.scale;
        }
    }

    static Pose Rest() => new Pose { p = Vector3.zero, r = Quaternion.identity, s = Vector3.one };
    // Unity mirrors .obj files on X
    static Vector3 Flip(float[] v) => new Vector3(-v[0], v[1], v[2]);
    static Pose ToPose(float[] p, float[] r, float[] s) => new Pose
    {
        p = Flip(p),
        r = new Quaternion(r[0], -r[1], -r[2], r[3]).normalized,
        s = new Vector3(s[0], s[1], s[2]),
    };

    // same curves as the editor
    static Pose Sample(Anim a, Key[] keys, float f)
    {
        int n = keys.Length;
        if (n == 1) return ToPose(keys[0].p, keys[0].r, keys[0].s);
        int i = -1;
        while (i < n - 1 && keys[i + 1].f <= f) i++;
        Key At(int k, out float t)
        {
            t = 0f;
            if (k >= 0 && k < n) { t = keys[k].f; return keys[k]; }
            if (!a.loop) return null;
            var key = keys[(k + n) % n];
            t = key.f + (k < 0 ? -a.frames : a.frames);
            return key;
        }
        var k1 = At(i, out float t1);
        var k2 = At(i + 1, out float t2);
        if (k1 == null) return ToPose(k2.p, k2.r, k2.s);
        if (k2 == null || k1.e == "step" || t2 - t1 < 1e-6f) return ToPose(k1.p, k1.r, k1.s);
        var k0 = At(i - 1, out float t0);
        var k3 = At(i + 2, out float t3);
        if (k0 != null && t1 - t0 < 1e-6f) k0 = null;
        if (k3 != null && t3 - t2 < 1e-6f) k3 = null;
        float s0 = 1f, s2 = Dot(k1.r, k2.r) < 0f ? -1f : 1f, s3 = 1f;
        if (k0 != null && Dot(k0.r, k1.r) < 0f) s0 = -1f;
        if (k3 != null) s3 = Dot(k2.r, k3.r) < 0f ? -s2 : s2;
        bool linear = k1.e == "linear", spline = k1.e == "spline";
        return ToPose(
            Channel(k0?.p, k1.p, k2.p, k3?.p, t0, t1, t2, t3, 1f, 1f, 1f, f, linear, spline),
            Channel(k0?.r, k1.r, k2.r, k3?.r, t0, t1, t2, t3, s0, s2, s3, f, linear, spline),
            Channel(k0?.s, k1.s, k2.s, k3?.s, t0, t1, t2, t3, 1f, 1f, 1f, f, linear, spline));
    }

    static float Dot(float[] a, float[] b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];

    static float[] Channel(float[] v0, float[] v1, float[] v2, float[] v3, float t0, float t1, float t2, float t3, float s0, float s2, float s3, float f, bool linear, bool spline)
    {
        var o = new float[v1.Length];
        float h = t2 - t1, t = (f - t1) / h, q = t * t, c = q * t;
        for (int i = 0; i < o.Length; i++)
        {
            float a = v1[i], b = v2[i] * s2;
            if (linear) { o[i] = a + (b - a) * t; continue; }
            float m1 = v0 != null ? Slope(v0[i] * s0, a, b, t0, t1, t2, spline) * h : spline ? b - a : 0f;
            float m2 = v3 != null ? Slope(a, b, v3[i] * s3, t1, t2, t3, spline) * h : spline ? b - a : 0f;
            o[i] = (2f * c - 3f * q + 1f) * a + (c - 2f * q + t) * m1 + (3f * q - 2f * c) * b + (c - q) * m2;
        }
        return o;
    }

    static float Slope(float v0, float v1, float v2, float t0, float t1, float t2, bool spline)
    {
        if (spline) return (v2 - v0) / (t2 - t0);
        float a = (v1 - v0) / (t1 - t0), b = (v2 - v1) / (t2 - t1);
        if (a * b <= 0f) return 0f;
        float top = 3f * Mathf.Min(Mathf.Abs(a), Mathf.Abs(b));
        return Mathf.Clamp((v2 - v0) / (t2 - t0), -top, top);
    }
}
