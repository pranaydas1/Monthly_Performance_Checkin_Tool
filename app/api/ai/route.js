// Runs on the SERVER, so GROQ_API_KEY is never sent to the browser.
import { NextResponse } from 'next/server';

async function askAI(system, user) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!res.ok) throw new Error('AI service error ' + res.status);
  const data = await res.json();
  return data.choices[0].message.content;
}

export async function POST(req) {
  try {
    const { mode, data } = await req.json();

    if (mode === 'summary') {
      // data = array of past reviews (most recent first)
      const text = data
        .slice(0, 3)
        .map((r) => `${r.month}: quality ${r.output_quality}, attendance ${r.attendance}, teamwork ${r.teamwork}. Manager said: "${r.comment}"`)
        .join('\n');
      const out = await askAI(
        'You are an HR assistant. Summarise the employee\'s performance trend in 3-4 plain sentences, addressed to the employee ("you"). Mention what is improving, what needs attention, and give ONE concrete next step. Only use the data given.',
        text
      );
      return NextResponse.json({ result: out });
    }

    if (mode === 'check') {
      // data = { output_quality, attendance, teamwork, comment }
      const out = await askAI(
        'You review a manager\'s draft performance feedback. 1) If the comment contradicts the scores (e.g. harsh comment with high scores, or praise with low scores), say so first. 2) If the comment is vague, point out what is missing. 3) Then write one improved, specific version of the comment (max 3 sentences). Keep the whole reply under 120 words.',
        `Scores (1-5): output quality ${data.output_quality}, attendance ${data.attendance}, teamwork ${data.teamwork}.\nDraft comment: "${data.comment}"`
      );
      return NextResponse.json({ result: out });
    }

    return NextResponse.json({ error: 'Unknown mode' }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
