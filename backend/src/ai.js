import { randomUUID } from 'node:crypto';
export async function analyzeWithAI(audit) {
  if (!process.env.OPENAI_API_KEY) return { enabled:false, message:'AI analysis skipped: OPENAI_API_KEY is not configured.' };
  const endpoint = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1/chat/completions';
  const images = (audit.screenshots || []).filter(x=>x.viewport==='desktop'||x.viewport==='mobile').slice(0,4);
  const content = [{type:'text',text:'Review these website screenshots for concrete visual UI/UX defects only. Look for broken alignment, clipping, overlapping, inconsistent spacing, unreadable contrast, missing visual hierarchy and responsive layout defects. Do not infer issues that are not visible. Return only JSON: {"findings":[{"severity":"critical|high|medium|low","title":"...","description":"...","viewport":"...","recommendation":"..."}]}. Limit to 12 findings.'}];
  for (const shot of images) content.push({type:'image_url',image_url:{url:`data:image/png;base64,${shot.image}`,detail:'low'}});
  const response = await fetch(endpoint,{method:'POST',headers:{'Authorization':`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',temperature:0.1,response_format:{type:'json_object'},messages:[{role:'user',content}]})});
  if(!response.ok) throw new Error(`AI provider returned HTTP ${response.status}`);
  const payload=await response.json();
  const raw=payload.choices?.[0]?.message?.content||'{}';
  const parsed=JSON.parse(raw);
  const findings=Array.isArray(parsed.findings)?parsed.findings:[];
  return {enabled:true,findings:findings.slice(0,12).map(x=>({...x,category:'AI visual review',pageUrl:audit.url,selector:'',id:randomUUID()}))};
}
