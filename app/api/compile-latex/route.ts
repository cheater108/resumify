import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { source } = await req.json();
  if (!source?.trim()) {
    return NextResponse.json({ error: "No LaTeX source provided." }, { status: 400 });
  }

  const res = await fetch("https://latex.ytotech.com/builds/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      compiler: "pdflatex",
      resources: [{ main: true, content: source }],
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const log = (body as { log_files?: Record<string, string> }).log_files?.["__main_document__.log"] ?? "";
    return NextResponse.json(
      { error: "LaTeX compilation failed.", log },
      { status: 422 }
    );
  }

  const pdf = await res.arrayBuffer();
  return new NextResponse(pdf, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="resume.pdf"',
    },
  });
}
