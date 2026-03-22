import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { domain, entities, attributes, relationships } = await req.json();
    if (!domain?.trim() || !entities?.trim()) {
      return NextResponse.json({ error: "Domain and entities are required." }, { status: 400 });
    }
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: `You are a database architect and data modeling expert specializing in ER diagrams, normalization, and relational schema design. Generate clear ER diagrams with proper cardinality notation.` },
        {
          role: "user",
          content: `Generate an Entity-Relationship diagram and analysis for:

**Application Domain:** ${domain}
**Entities:** ${entities}
**Attributes:** ${attributes || "Will suggest common attributes"}
**Relationships:** ${relationships || "Will suggest based on domain"}

Generate a comprehensive ER modeling document including:

## ER Diagram (ASCII/Text Format)
Draw a clear text-based ER diagram with:
- Entity boxes with primary key underlined
- Attributes listed under each entity
- Relationships shown with crow's foot notation (||——< for 1:N, ||——|| for 1:1, }<——>{ for N:N)
- Relationship verbs on the lines

## Entity Definitions
For each entity:
- Entity name and purpose
- Full attribute list with types
- Primary key (PK) marked
- Foreign keys (FK) marked

## Relationship Summary Table
| Entity A | Relationship | Entity B | Cardinality | Description |

## Cardinality Notation Guide
Explain the notation used in the diagram.

## Normalization Analysis
Analyze the schema for:
- 1NF (Atomic values): Does each column have single values?
- 2NF (No partial dependencies): Are non-key attributes fully dependent on the whole primary key?
- 3NF (No transitive dependencies): Are non-key attributes independent of each other?

## Suggested Improvements
If any normalization issues found, suggest how to fix them.

## Index Strategy
Recommended indexes for performance:
| Table | Column(s) | Index Type | Reason |

Format everything clearly with ### headers and ASCII diagrams.`,
        },
      ],
      max_tokens: 1400,
      temperature: 0.7,
    });
    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Generation failed." }, { status: 500 });
  }
}
