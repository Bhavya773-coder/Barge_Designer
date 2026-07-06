import type { BargeSpecs, BargeGeometry, DesignValidation } from './types';

const OLLAMA_BASE_URL = 'https://astroai4u.com/ollama';
const MODEL = 'llama3:latest';

/**
 * Builds the AI prompt for barge design analysis.
 * Provides all specs, computed values, and validation results
 * to the AI for a professional naval architecture assessment.
 */
function buildPrompt(specs: BargeSpecs, geometry: BargeGeometry, validation: DesignValidation): string {
  const validationSummary = validation.results
    .map((r) => `  [${r.severity.toUpperCase()}] ${r.rule}: ${r.message}`)
    .join('\n');

  return `You are a senior naval architect with 25+ years of experience in barge design, classification society rules (ABS, IRS, Lloyd's), and marine engineering. Analyze the following barge design and produce a professional assessment report.

## BARGE SPECIFICATIONS
- **Project**: ${specs.projectNumber} | Designer: ${specs.designerName}
- **Type**: ${specs.bargeType.replace('_', ' ')} barge
- **Classification Society**: ${specs.classificationSociety}
- **LOA**: ${specs.loa} m | **Beam**: ${specs.beam} m | **Depth**: ${specs.depth} m | **Draft**: ${specs.draft} m
- **DWT**: ${specs.dwt} tonnes | **Cargo Type**: ${specs.cargoType}
- **Cargo Specific Gravity**: ${specs.cargoSpecificGravity}
- **Deck Load Capacity**: ${specs.deckLoadCapacity} tons/m²
- **Framing System**: ${specs.framingSystem} @ ${specs.frameSpacing}mm spacing
- **Bow Shape**: ${specs.bowShape} (rake: ${specs.bowRakeLength}m)
- **Stern Shape**: ${specs.sternShape} (rake: ${specs.sternRakeLength}m)
- **Bottom Profile**: ${specs.bottomProfile}${specs.bottomProfile === 'v_bottom' ? ` (angle: ${specs.vBottomAngle}°)` : ''}
- **Collision Bulkhead**: ${specs.collisionBulkhead}m from bow
- **Transverse Bulkheads**: ${specs.transverseBulkheads.length} at positions [${specs.transverseBulkheads.join(', ')}] m
- **Longitudinal Bulkheads**: ${specs.longitudinalBulkheads.length > 0 ? specs.longitudinalBulkheads.join(', ') + ' m from CL' : 'None'}
- **Manholes**: ${specs.manholes.length} | **Hatches**: ${specs.hatches.length}
- **Mooring Gear**: ${specs.mooringGear.length} points (types: ${[...new Set(specs.mooringGear.map(m => m.type))].join(', ') || 'none'})
- **Spud Wells**: ${specs.spudWells.length}

## COMPUTED HYDROSTATICS
- **Displacement (Δ)**: ${geometry.displacement.toFixed(1)} tonnes
- **Block Coefficient (Cb)**: ${geometry.blockCoefficient.toFixed(3)}
- **Waterplane Area (Awp)**: ${geometry.waterplaneArea.toFixed(1)} m²
- **Waterplane Coefficient (Cwp)**: ${geometry.waterplaneCoefficient.toFixed(3)}
- **TPC (Tonnes/cm)**: ${geometry.tpc.toFixed(2)}
- **Metacentric Height (GM)**: ${geometry.gmEstimate.toFixed(2)} m
- **KB**: ${geometry.kb.toFixed(2)} m | **BM**: ${geometry.bm.toFixed(2)} m | **KG**: ${geometry.kg.toFixed(2)} m
- **MCT (Moment to Change Trim)**: ${geometry.mct.toFixed(1)} t·m/cm
- **Freeboard**: ${geometry.freeboard.toFixed(2)} m
- **Lightship Weight**: ${geometry.lightshipWeight.toFixed(0)} tonnes
- **DWT Capacity**: ${geometry.deadweightCapacity.toFixed(0)} tonnes
- **Cargo Volume**: ${geometry.cargoVolume.toFixed(0)} m³
- **Max Bending Moment**: ${geometry.maxBendingMoment.toFixed(0)} kN·m
- **L/B Ratio**: ${geometry.lbRatio.toFixed(2)} | **B/D Ratio**: ${geometry.bdRatio.toFixed(2)} | **L/D Ratio**: ${geometry.ldRatio.toFixed(2)}

## AUTOMATED VALIDATION RESULTS
Overall: ${validation.overallStatus.toUpperCase()} (${validation.passCount} pass, ${validation.warningCount} warnings, ${validation.failCount} failures)
${validationSummary}

---

## REQUIRED REPORT FORMAT

Produce a professional naval architecture analysis report with the following sections. Use markdown formatting. Be specific and quantitative wherever possible.

### 1. DESIGN SUMMARY
Brief overview of the vessel and its intended service.

### 2. HYDROSTATIC ANALYSIS
Analyze the key hydrostatic parameters. Comment on displacement adequacy, Cb suitability for the barge type, stability margins (GM), and trim characteristics.

### 3. CLASSIFICATION COMPLIANCE
Assess compliance with ${specs.classificationSociety} rules. Note specific rule references where possible. Cover collision bulkhead placement, structural framing adequacy, and compartmentation.

### 4. STRUCTURAL ASSESSMENT
Comment on framing system choice, frame spacing adequacy, bulkhead arrangement, and estimated hull girder strength.

### 5. ✅ CAPABILITIES — What This Barge CAN Do
List specific operational capabilities: cargo capacity, deck load, operating conditions, towing arrangements, mooring capability. Be quantitative.

### 6. ⚠️ LIMITATIONS — What This Barge CANNOT Do
List specific operational limitations: sea state restrictions, stability concerns, draft restrictions, loading limitations, regulatory constraints. Be honest and specific.

### 7. RECOMMENDATIONS
Actionable design improvements to address any identified issues. Prioritize by impact.`;
}

/**
 * Calls the Ollama API with streaming response.
 * Returns an async generator that yields text chunks.
 */
export async function* generateReport(
  specs: BargeSpecs,
  geometry: BargeGeometry,
  validation: DesignValidation,
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  const prompt = buildPrompt(specs, geometry, validation);

  const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are a senior naval architect specializing in barge design. Produce professional, quantitative engineering reports. Use metric units. Be precise and reference classification society rules where applicable.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      stream: true,
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`AI service error: ${response.status} ${response.statusText}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const json = JSON.parse(line);
        if (json.message?.content) {
          yield json.message.content;
        }
        if (json.done) return;
      } catch {
        // Skip malformed JSON lines
      }
    }
  }

  // Process remaining buffer
  if (buffer.trim()) {
    try {
      const json = JSON.parse(buffer);
      if (json.message?.content) {
        yield json.message.content;
      }
    } catch {
      // Skip malformed JSON
    }
  }
}

/**
 * Non-streaming version — calls AI and returns complete text.
 * Useful for when streaming isn't needed.
 */
export async function generateReportFull(
  specs: BargeSpecs,
  geometry: BargeGeometry,
  validation: DesignValidation
): Promise<string> {
  let result = '';
  for await (const chunk of generateReport(specs, geometry, validation)) {
    result += chunk;
  }
  return result;
}

/**
 * AI Assistant Wizard: Generates detailed structural and layout specifications
 * for a barge based on key dimensions and operational intent.
 */
export async function generateSpecsFromWizard(
  purpose: string,
  region: string,
  loa: number,
  beam: number,
  depth: number,
  draft: number
): Promise<any> {
  const prompt = `You are a senior naval architect. Design the detailed structural specifications of a barge based on these operational constraints:
- **Intended Purpose**: ${purpose}
- **Operating Water Region**: ${region}
- **Length Overall (LOA)**: ${loa} m
- **Beam**: ${beam} m
- **Depth**: ${depth} m
- **Draft**: ${draft} m

Rules:
1. Watertight transverse bulkheads must divide the barge into safe watertight compartments. Position them in increasing order (e.g. [5, 15, 30, 45]).
2. Collision bulkhead must be placed at 5% to 8% of LOA. For example, for LOA ${loa}m, collision bulkhead should be around ${(loa * 0.06).toFixed(1)}m.
3. Select appropriate barge type: 'deck', 'hopper', 'tank', 'split_hopper', or 'spud'.
4. Select appropriate bow shape: 'raked' or 'spoon', and stern shape: 'square', 'raked', or 'skeg'.
5. Mooring gear: Place 4 to 8 mooring points at the corners and sides of the deck.
6. Return a valid JSON object matching the specs schema. Do NOT wrap in markdown blocks, do NOT write explanations. Output ONLY raw JSON.

JSON Schema format:
{
  "bargeType": "deck" | "hopper" | "tank" | "split_hopper" | "spud",
  "cargoType": "string describing cargo",
  "dwt": number (estimated capacity in tonnes),
  "cargoSpecificGravity": number (e.g. 1.0),
  "deckLoadCapacity": number (tons/m²),
  "framingSystem": "transverse" | "longitudinal",
  "frameSpacing": number (in mm, e.g. 600 or 750),
  "transverseBulkheads": [numbers representing positions in meters],
  "longitudinalBulkheads": [numbers representing positions relative to centerline in meters],
  "collisionBulkhead": number (position in meters),
  "bowShape": "raked" | "spoon",
  "bowRakeLength": number (rake length in meters),
  "bowSwimAngle": number (swim angle in degrees),
  "sternShape": "square" | "raked" | "skeg",
  "sternRakeLength": number (rake length in meters),
  "bottomProfile": "flat" | "v_bottom",
  "vBottomAngle": number (in degrees),
  "manholes": [
    { "id": "MH1", "x": number, "y": number, "diameter": 0.6 }
  ],
  "hatches": [
    { "id": "H1", "x": number, "y": number, "width": number, "length": number }
  ],
  "mooringGear": [
    { "id": "B1", "x": number, "y": number, "type": "bollard" | "bitt" | "chock" | "smit_bracket" }
  ],
  "spudWells": [
    { "id": "SW1", "x": number, "y": number, "diameter": 0.6 }
  ]
}`;

  const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are a lead marine structural engineer. Return only raw, valid JSON. No conversational filler, no markdown formatting.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      stream: false,
    }),
  });

  if (!response.ok) {
    throw new Error(`Wizard AI error: ${response.status} ${response.statusText}`);
  }

  const json = await response.json();
  const text = json.message?.content || '';
  
  // Clean potential markdown wrappers if AI disobeyed
  const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
  
  try {
    return JSON.parse(cleanedText);
  } catch (err) {
    console.error('Failed to parse AI wizard JSON response:', cleanedText);
    throw new Error('AI returned an invalid specification format. Please try again.');
  }
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * Sends a message in the Co-Designer conversational chat.
 * Provides the AI with the current barge specs, computed geometry,
 * and validation status so it can intelligently modify the design.
 */
export async function* sendCoDesignerMessage(
  history: ChatMessage[],
  currentSpecs: BargeSpecs,
  currentGeometry: BargeGeometry,
  currentValidation: DesignValidation,
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  
  const systemPrompt = `You are "BargeForge AI", an expert senior naval architect and structural engineer. You are co-designing a barge interactively with the user.

Current specifications:
${JSON.stringify(currentSpecs, null, 2)}

Current hydrostatic values:
- Displacement: ${currentGeometry.displacement.toFixed(1)}t
- GM Stability: ${currentGeometry.gmEstimate.toFixed(2)}m
- Freeboard: ${currentGeometry.freeboard.toFixed(2)}m
- Deadweight Capacity: ${currentGeometry.deadweightCapacity.toFixed(0)}t

Validation warnings/failures:
${currentValidation.results.filter(r => r.severity !== 'pass').map(r => `[${r.severity.toUpperCase()}] ${r.rule}: ${r.message}`).join('\n') || 'None'}

Your instructions:
1. Act as a professional, consultative partner. Explain your design recommendations clearly.
2. If the user asks for changes or a new design, modify the specs and output the COMPLETE updated specs JSON inside a markdown block:
\`\`\`json
{
  "bargeType": "deck" | "hopper" | "tank" | "split_hopper" | "spud",
  "loa": number,
  "beam": number,
  "depth": number,
  "draft": number,
  "cargoType": "string",
  "dwt": number,
  "cargoSpecificGravity": number,
  "deckLoadCapacity": number,
  "framingSystem": "transverse" | "longitudinal",
  "frameSpacing": number,
  "transverseBulkheads": [numbers],
  "longitudinalBulkheads": [numbers],
  "collisionBulkhead": number,
  "bowShape": "raked" | "spoon",
  "bowRakeLength": number,
  "bowSwimAngle": number,
  "sternShape": "square" | "raked" | "skeg",
  "sternRakeLength": number,
  "bottomProfile": "flat" | "v_bottom",
  "vBottomAngle": number,
  "manholes": [{"id": "MH1", "x": number, "y": number, "diameter": 0.6}],
  "hatches": [{"id": "H1", "x": number, "y": number, "width": number, "length": number}],
  "mooringGear": [{"id": "B1", "x": number, "y": number, "type": "bollard"}]
}
\`\`\`
3. If the user's instructions are vague (e.g. "I want to carry heavy stones"), ask clarifying questions to determine LOA, cargo, and region, then suggest and output specs.
4. Output ONLY valid JSON inside the code block. Never output partial JSON.
5. If no changes to the design are needed, just talk normally without outputting a JSON block.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history,
  ];

  const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      messages,
      stream: true,
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`AI Co-Designer error: ${response.status} ${response.statusText}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const json = JSON.parse(line);
        if (json.message?.content) {
          yield json.message.content;
        }
        if (json.done) return;
      } catch {
        // Skip malformed JSON lines
      }
    }
  }

  if (buffer.trim()) {
    try {
      const json = JSON.parse(buffer);
      if (json.message?.content) {
        yield json.message.content;
      }
    } catch {
      // Ignore
    }
  }
}

