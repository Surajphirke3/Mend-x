"""
Reproducible Android/Edge GGUF + mmproj export helper for the fine-tuned APEX checkpoint
(models/APEX/MENDX_stable_finetuned · SmolVLM2-500M).

Preserves the exact fine-tuned weights (never substitutes the base SmolVLM2 model).
Requires a local clone/build of llama.cpp (with convert_hf_to_gguf.py and llama-quantize).

Usage:
    python backend/scripts/export_apex_gguf.py --llama-cpp-dir /path/to/llama.cpp --out-dir models/APEX/mobile-gguf
"""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CHECKPOINT = REPO_ROOT / "models" / "APEX" / "MENDX_stable_finetuned"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def run(cmd: list[str]) -> None:
    print("Running:", " ".join(cmd))
    subprocess.run(cmd, check=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Export fine-tuned APEX SmolVLM2 checkpoint to GGUF + mmproj for Android llama.rn")
    parser.add_argument("--checkpoint", type=Path, default=DEFAULT_CHECKPOINT)
    parser.add_argument("--llama-cpp-dir", type=Path, required=True, help="Path to llama.cpp checkout containing convert_hf_to_gguf.py")
    parser.add_argument("--out-dir", type=Path, default=REPO_ROOT / "models" / "APEX" / "mobile-gguf")
    parser.add_argument("--quant", default="Q4_K_M", choices=["Q4_K_M", "Q5_K_M", "Q8_0"], help="Text decoder quantization")
    args = parser.parse_args()

    if not (args.checkpoint / "model.safetensors").exists():
        print(f"ERROR: Checkpoint model.safetensors not found in {args.checkpoint}", file=sys.stderr)
        sys.exit(1)

    convert_script = args.llama_cpp_dir / "convert_hf_to_gguf.py"
    if not convert_script.exists():
        print(f"ERROR: convert_hf_to_gguf.py not found in {args.llama_cpp_dir}", file=sys.stderr)
        sys.exit(1)

    args.out_dir.mkdir(parents=True, exist_ok=True)
    fp16_text = args.out_dir / "apex-text-f16.gguf"
    mmproj = args.out_dir / "apex-mmproj-f16.gguf"
    quant_text = args.out_dir / f"apex-text-{args.quant}.gguf"

    # 1. Convert fine-tuned text decoder to F16 GGUF
    run([sys.executable, str(convert_script), str(args.checkpoint), "--outfile", str(fp16_text), "--outtype", "f16"])

    # 2. Convert fine-tuned vision encoder + pixel-shuffle projector to mmproj GGUF
    run([sys.executable, str(convert_script), str(args.checkpoint), "--mmproj", "--outfile", str(mmproj), "--outtype", "f16"])

    # 3. Quantize text decoder if llama-quantize binary exists
    quant_bin = args.llama_cpp_dir / "build" / "bin" / ("llama-quantize.exe" if sys.platform == "win32" else "llama-quantize")
    if quant_bin.exists():
        run([str(quant_bin), str(fp16_text), str(quant_text), args.quant])
        final_model = quant_text
    else:
        print(f"NOTE: {quant_bin} not found; keeping F16 GGUF ({fp16_text}). Compile llama.cpp to quantize to {args.quant}.")
        final_model = fp16_text

    manifest = {
        "version": "1.0.0",
        "checkpoint_name": args.checkpoint.name,
        "format": "gguf",
        "quantization": args.quant if final_model == quant_text else "f16",
        "model_file": final_model.name,
        "model_size_bytes": final_model.stat().st_size,
        "model_sha256": sha256_file(final_model),
        "mmproj_file": mmproj.name,
        "mmproj_size_bytes": mmproj.stat().st_size,
        "mmproj_sha256": sha256_file(mmproj),
        "total_size_bytes": final_model.stat().st_size + mmproj.stat().st_size,
    }
    manifest_path = args.out_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Wrote mobile manifest to {manifest_path}")


if __name__ == "__main__":
    main()
