export const getStudyInsight = async (
  weakSubject: string,
  score: number,
  wrongTopics: string[]
): Promise<string> => {
  try {
    const response = await fetch('/api/study-insight', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        weakSubject,
        score,
        wrongTopics,
      }),
    });

    if (!response.ok) {
      throw new Error(`Study insight request failed: ${response.status}`);
    }

    const data = (await response.json()) as { insight?: string };

    if (!data.insight) {
      throw new Error('Study insight response is empty');
    }

    return data.insight;
  } catch (error) {
    console.error('Study insight API error:', error);
    return `${weakSubject} 과목에 대한 집중 학습이 필요해 보입니다. ${
      wrongTopics.length > 0
        ? `특히 ${wrongTopics[0]} 부분을 다시 점검해보세요.`
        : '기본 개념부터 다시 점검해보세요.'
    }`;
  }
};
