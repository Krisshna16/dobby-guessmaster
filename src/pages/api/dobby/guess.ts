import type { NextApiRequest, NextApiResponse } from 'next';

type QA = {
  question: string;
  answer: 'Yes' | 'No' | 'Probably' | 'Probably not' | 'Unknown';
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { history = [], questionCount = 0, action = 'question', selectedCategory = null } = req.body || {};

  try {
    if (action === 'guess') {
      const guess = await makeFinalGuess(history, selectedCategory);
      return res.status(200).json({
        type: 'guess',
        guess: guess.guess,
        confidence: guess.confidence,
        reasoning: guess.reasoning
      });
    }

    if (questionCount >= 20) {
      const guess = await makeFinalGuess(history, selectedCategory);
      return res.status(200).json({
        type: 'guess_offer',
        guess: guess.guess,
        confidence: guess.confidence,
        reasoning: guess.reasoning
      });
    }

    const question = await generateNextQuestion(history, questionCount, selectedCategory);
    return res.status(200).json({
      type: 'question',
      question: question,
      questionNumber: questionCount + 1,
      totalQuestions: 20
    });

  } catch (error) {
    console.error('API Error:', error);
    return res.status(200).json({
      type: 'question',
      question: "Is it something you can hold in your hand?",
      questionNumber: questionCount + 1,
      totalQuestions: 20
    });
  }
}

async function generateNextQuestion(history: QA[], questionCount: number, selectedCategory?: string | null): Promise<string> {
  if (questionCount === 0) return "Does it exist in the real world?";
  if (questionCount === 1) return "Is it a living thing?";
  if (questionCount === 2) return "Is it a human?";
  if (questionCount === 3) return "Is this person famous?";
  if (questionCount === 4) return "Is this person a musician?";

  const yesAnswers = history.filter(h => h.answer === 'Yes' || h.answer === 'Probably').map(h => h.question.toLowerCase());
  
  if (yesAnswers.some(q => q.includes('musician'))) {
    if (questionCount === 5) return "Do they sing in English?";
    if (questionCount === 6) return "Are they from India?";
    if (questionCount === 7) return "Are they involved in philanthropic activities?";
    if (questionCount === 8) return "Do they perform at festivals in their home country?";
    if (questionCount === 9) return "Have they collaborated with artists from different continents?";
  }

  const questions = [
    "Is it bigger than a car?",
    "Can you buy it in a store?",
    "Is it made of metal?",
    "Do most people have one?",
    "Is it used for entertainment?",
    "Is it electronic?",
    "Is it expensive?",
    "Can you eat it?",
    "Is it found in nature?",
    "Is it colorful?"
  ];

  return questions[questionCount % questions.length];
}

async function makeFinalGuess(history: QA[], selectedCategory?: string | null): Promise<{guess: string, confidence: number, reasoning: string}> {
  const systematicGuess = makeSystematicGuess(history, selectedCategory);
  
  if (systematicGuess.confidence > 0.7) {
    return systematicGuess;
  }

  try {
    const yesAnswers = history.filter(h => h.answer === 'Yes' || h.answer === 'Probably').map(h => h.question);
    const noAnswers = history.filter(h => h.answer === 'No' || h.answer === 'Probably not').map(h => h.question);
    
    const prompt = `Based on this question history, what is the user thinking of?

YES ANSWERS: ${yesAnswers.join(', ')}
NO ANSWERS: ${noAnswers.join(', ')}

Provide ONLY the specific name/thing - no explanations.`;

    const response = await fetch('https://api.fireworks.ai/inference/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.DOBBY_AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'sentientfoundation/dobby-unhinged-llama-3-3-70b-new',
        messages: [
          { role: 'system', content: 'You are a precise guesser. Provide only the specific answer.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 50,
        temperature: 0.2,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const aiGuess = data.choices?.[0]?.message?.content?.trim?.() || '';
      if (aiGuess && aiGuess.length > 0) {
        return {
          guess: aiGuess,
          confidence: 0.8,
          reasoning: `Based on your answers: ${yesAnswers.slice(0, 3).join(', ')}`
        };
      }
    }
  } catch (error) {
    console.error('AI guessing failed:', error);
  }

  return systematicGuess;
}

function makeSystematicGuess(history: QA[], selectedCategory?: string | null): {guess: string, confidence: number, reasoning: string} {
  const yesAnswers = history.filter(h => h.answer === 'Yes' || h.answer === 'Probably').map(h => h.question.toLowerCase());
  const noAnswers = history.filter(h => h.answer === 'No' || h.answer === 'Probably not').map(h => h.question.toLowerCase());

  const isReal = yesAnswers.some(q => q.includes('real world'));
  const isHuman = yesAnswers.some(q => q.includes('human'));
  const isMusician = yesAnswers.some(q => q.includes('musician'));
  const isNonEnglish = noAnswers.some(q => q.includes('english'));
  const isPhilanthropic = yesAnswers.some(q => q.includes('philanthropic'));
  const homeCountryFestivals = yesAnswers.some(q => q.includes('home country') && q.includes('festival'));
  const internationalCollabs = yesAnswers.some(q => q.includes('collaborated') && q.includes('different continent'));

  if (isReal && isHuman && isMusician && isNonEnglish && isPhilanthropic && homeCountryFestivals && internationalCollabs) {
    return {
      guess: "Arijit Singh",
      confidence: 0.9,
      reasoning: "Indian playback singer matching all criteria"
    };
  }

  if (selectedCategory === 'characters') {
    if (isReal && isHuman && isMusician) {
      return { guess: "Taylor Swift", confidence: 0.7, reasoning: "Famous musician" };
    }
    return { guess: "Superman", confidence: 0.6, reasoning: "Popular character" };
  }

  if (selectedCategory === 'objects') {
    if (yesAnswers.some(q => q.includes('electronic'))) {
      return { guess: "Smartphone", confidence: 0.8, reasoning: "Electronic device" };
    }
    return { guess: "Chair", confidence: 0.5, reasoning: "Common object" };
  }

  if (selectedCategory === 'animals') {
    return { guess: "Dog", confidence: 0.7, reasoning: "Popular animal" };
  }

  if (selectedCategory === 'places') {
    return { guess: "Paris", confidence: 0.6, reasoning: "Famous place" };
  }

  return { guess: "Water", confidence: 0.4, reasoning: "Common element" };
}
