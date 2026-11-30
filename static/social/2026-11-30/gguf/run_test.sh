#!/bin/bash
# real box test 2026-11-30; every step logged with date + exit code
cd /workspace/proof-gguf-2026-11-30; . .venv/bin/activate
L=steps.log
st(){ echo "$(date -Iseconds) START $1" >> $L; }
en(){ echo "$(date -Iseconds) END $1 exit=$2" >> $L; }
F=qwen2.5-0.5b-instruct-q2_k.gguf
st download; curl -sS -L --fail -o $F https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/$F 2> download.err; en download $?
sha256sum $F > gguf_sha256.txt; ls -l $F > gguf_size.txt
st scan; gguf-radar scan --no-token --no-color --json scan.json $F > scan.out 2> scan.err; en scan $?
st compare; gguf-radar compare-template --no-token --base Qwen/Qwen2.5-0.5B-Instruct --json compare.json $F > compare.out 2> compare.err; en compare $?
echo done >> $L
