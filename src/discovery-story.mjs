// Public presentation copy only. Both renderers keep the same channel
// order, followed by the hotel's website and direct request.
export function discoveryStory(t){
  const labels=[t('Discovery','Поиск'),t('Hotel website','Сайт отеля'),t('Direct request','Прямая заявка')];
  const frames=[
    ['Google Search',t('A traveller searches for a hotel matching their needs.','Путешественник ищет отель под свои потребности.')],
    ['AI Overview',t('An illustrative AI summary points to a hotel source.','Пример AI-обзора указывает на источник гостиницы.')],
    ['ChatGPT',t('A sample conversation helps explore the stay.','Пример диалога помогает изучить варианты отдыха.')],
    ['Perplexity',t('An illustrative answer references the hotel website.','Пример ответа со ссылкой на сайт гостиницы.')],
    [t('Local discovery','Локальный поиск'),t('A fictional local profile introduces the property.','Вымышленный локальный профиль знакомит с отелем.')],
    [labels[1],t('The guest opens the hotel’s own digital experience.','Гость знакомится с собственным сайтом гостиницы.')],
    [labels[2],t('The guest reviews the room and can open a demo request.','Гость может открыть форму и проверить демозаявку.')]
  ];
  return {labels,frames};
}
