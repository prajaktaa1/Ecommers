const getTextList = (value) => Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()) : [];

const generateProductDescription = async (req, res) => {
  try {
    const { name, category, material } = req.body;
    const color = getTextList(req.body.color);
    const occasion = getTextList(req.body.occasion);
    const tags = getTextList(req.body.tags);
    if (![name, category, material].every((value) => typeof value === 'string' && value.trim())) {
      return res.status(400).json({ message: 'Product name, category, and material are required' });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ message: 'Gemini description generation is not configured' });
    }
    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    const prompt = `Write one concise ecommerce product description (maximum 55 words) for ShopAI. Be accurate, appealing, and do not invent specifications. Do not use markdown, headings, pricing, discounts, or claims not provided. Product: ${JSON.stringify({ name: name.trim(), category: category.trim(), material: material.trim(), color, occasion, tags })}`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 140 } })
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ message: data.error?.message || 'Gemini description generation failed' });
    const description = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
    if (!description) return res.status(502).json({ message: 'Gemini did not return a product description' });
    return res.status(200).json({ description: description.slice(0, 600) });
  } catch (error) {
    return res.status(502).json({ message: 'Unable to generate product description', error: error.message });
  }
};

module.exports = { generateProductDescription };
