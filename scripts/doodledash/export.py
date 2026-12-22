"""Packs the taught network for the game: whole-number weights, only the words in shared/doodledash/words.ts.
Usage: python export.py <folder> <words.json> -> writes shared/doodledash/brainData.ts"""
import base64, json, os, sys
import numpy as np, torch

d = torch.load(f"{sys.argv[1]}/brain.pt"); words = json.load(open(sys.argv[2])); net = d["net"]
keep = [d["labels"].index(w) for w in words]
w8, fl = [], []
for n in ["c1", "c2", "c3", "c4", "f1", "f2"]:
    w, b = net[n + ".weight"].numpy(), net[n + ".bias"].numpy()
    if n == "f2": w, b = w[keep], b[keep]
    w = w.reshape(len(w), -1); s = np.abs(w).max(1) / 127
    w8.append(np.round(w / s[:, None]).astype(np.int8).ravel()); fl += [s.astype("<f4"), b.astype("<f4")]
out = os.path.join(os.path.dirname(__file__), "../../shared/doodledash/brainData.ts")
b64 = lambda a: base64.b64encode(np.concatenate(a).tobytes()).decode()
open(out, "w").write("// Nib's brain (brain.ts), written by scripts/doodledash/export.py. Don't edit: a change of words means teaching it again.\n"
                     f"export const NUMBERS =\n  '{b64(w8)}';\nexport const SCALES =\n  '{b64(fl)}';\n")
print(len(words), "words", os.path.getsize(out), "bytes")
