import { test, expect } from '@playwright/test';

const base = process.env.TEST_BASE_URL || 'https://lokpokhrel11.github.io/jyotisha-darshan/index.html';
const chapter = (n) => `${base}?chapter=${n}&e2e=1`;

// The weekly schedule (course-schedule.js) hides chapters that have not opened yet.
// Content tests read every chapter, so they run in the schedule's preview mode.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('jd-schedule-preview', '1'));
});

test('Weekly schedule: chapters open by date', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date('2027-02-16T03:30:00Z')); // after chapter 3 opens (15 Feb, 7 pm Vancouver)
  await page.goto(`${base}?e2e=1`);
  await expect(page.locator('#weeklySchedule .sched-list li')).toHaveCount(15);
  await expect(page.locator('#weeklySchedule li.is-open')).toHaveCount(3);
  await expect(page.locator('.chapter-card.is-scheduled')).toHaveCount(12);
  await page.goto(chapter(4));
  await expect(page.locator('#sched-chapter-4.is-visible')).toBeVisible();
  await expect(page.locator('#chapter4')).toBeHidden();
  await page.goto(chapter(3));
  await expect(page.locator('#chapter3')).toBeVisible();
  await ctx.close();
});

test('Chapter 2: all 20 answers score, review and reset', async ({ page }) => {
  await page.goto(chapter(2));
  await page.getByRole('tab', { name: 'परीक्षा' }).click();
  const form = page.locator('#chapter2ExamForm');
  await expect(form).toBeVisible();
  const questions = page.locator('#chapter2ExamQuestions fieldset.exam-question');
  await expect(questions).toHaveCount(20);
  for (let i = 0; i < 20; i++) {
    await page.locator(`#chapter2ExamQuestions input[name="chapter2q${i}"][value="0"]`).check();
    if (i < 19) await page.locator('.exam-stepper').filter({ hasText: `प्रश्न ${i + 1} / 20` }).getByRole('button', { name: /अर्को प्रश्न/ }).click();
  }
  await expect(page.locator('#examProgress')).toContainText('20/20');
  await form.locator('button[type="submit"]').click();
  await expect(page.locator('#examResults h3')).toContainText(/\d+\/20/);
  await expect(page.locator('#examResults p')).toHaveCount(20);
  await page.locator('#examReset').click();
  await expect(page.locator('#examProgress')).toContainText('0/20');
  await expect(page.locator('#chapter2ExamQuestions input:checked')).toHaveCount(0);
  await expect(page.locator('#chapter2ExamQuestions fieldset.exam-question:not([hidden])')).toHaveCount(1);
  await expect(page.locator('.exam-stepper').filter({ hasText: 'प्रश्न 1 / 20' })).toBeVisible();
});

test('Chapter 3: score, review and reset', async ({ page }) => {
  await page.goto(chapter(3));
  await page.getByRole('tab', { name: 'परीक्षा' }).click();
  const form = page.locator('#chapter3ExamForm');
  const questions = page.locator('#chapter3ExamQuestions fieldset.exam-question');
  await expect(questions).toHaveCount(15);
  for (let i = 0; i < 15; i++) {
    await page.locator(`#chapter3ExamQuestions input[name="ch3q${i}"][value="0"]`).check();
    if (i < 14) await page.locator('.exam-stepper').filter({ hasText: `प्रश्न ${i + 1} / 15` }).getByRole('button', { name: /अर्को प्रश्न/ }).click();
  }
  await expect(page.locator('#chapter3Progress')).toContainText('15/15');
  await form.locator('button[type="submit"]').click();
  await expect(page.locator('#chapter3Results h3')).toContainText(/\d+\/15/);
  await expect(page.locator('#chapter3Results p')).toHaveCount(15);
  await page.locator('#chapter3Reset').click();
  await expect(page.locator('#chapter3Progress')).toContainText('0/15');
  await expect(page.locator('#chapter3ExamQuestions input:checked')).toHaveCount(0);
  await expect(page.locator('#chapter3ExamQuestions fieldset.exam-question:not([hidden])')).toHaveCount(1);
});

for (const width of [320, 375, 430, 768]) {
  test(`Mobile ${width}px: no horizontal document overflow on chapters 1–8`, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    for (let n = 1; n <= 8; n++) {
      await page.goto(chapter(n));
      await expect(page.locator('body')).toBeVisible();
      const widths = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth
      }));
      expect(widths.content, `Chapter ${n} overflows at ${width}px`).toBeLessThanOrEqual(widths.viewport + 2);
    }
  });
}


for (const width of [320, 375, 430, 768]) {
  test(`Mobile ${width}px: chapters 9–15 have no document overflow or stacked sticky navigation`, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    for (let n = 9; n <= 15; n++) {
      await page.goto(chapter(n));
      await expect(page.locator(`#chapter${n}`)).toBeVisible();
      const audit = await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth;
        const content = document.documentElement.scrollWidth;
        const banner = document.querySelector('.chapter-focus-banner');
        const bannerPosition = banner ? getComputedStyle(banner).position : null;
        const overflowing = [...document.querySelectorAll('main button, main input, main select, main fieldset')]
          .filter(el => {
            const rect = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return style.display !== 'none' && style.visibility !== 'hidden' && rect.width && (rect.right > innerWidth + 3 || rect.left < -3);
          }).slice(0, 5).map(el => el.id || el.className || el.tagName);
        return { viewport, content, bannerPosition, overflowing };
      });
      expect(audit.content, `Chapter ${n} document overflow at ${width}px`).toBeLessThanOrEqual(audit.viewport + 2);
      if (width <= 760) expect(audit.bannerPosition, `Chapter ${n} sticky banner at ${width}px`).not.toBe('sticky');
      expect(audit.overflowing, `Chapter ${n} controls outside ${width}px viewport`).toEqual([]);
    }
  });
}

test('Chapter 7: focused reading, house lords, and quiz feedback', async ({ page }) => {
 await page.goto(chapter(7));
 await expect(page.locator('#chapter7')).toBeVisible();
 await expect(page.locator('#chapter7')).toBeVisible();
 await expect(page.locator('#ch7LordRows tr')).toHaveCount(12);
 await expect(page.locator('#ch7LordRows tr').nth(9)).toContainText('शनि');
 await page.locator('#ch7Asc').selectOption('7');
 await expect(page.locator('#ch7LordRows tr').first()).toContainText('मङ्गल');
 for(const [i,answer] of [1,1,0,0,1,2,1,2].entries()) await page.locator(`#ch7Quiz input[name="ch7q${i}"][value="${answer}"]`).check();
 await page.locator('#ch7Quiz button[type="submit"]').click();
 await expect(page.locator('#ch7Feedback')).toContainText('प्राप्त अङ्क:');
});

test('Chapter 7: chart has twelve selectable houses and accurate source examples', async ({page})=>{
 await page.goto(chapter(7));
 await expect(page.locator('#ch7Chart [data-house]')).toHaveCount(12);
 await expect(page.locator('#ch7HouseButtons button')).toHaveCount(12);
 await page.locator('#ch7HouseButtons button[data-house="10"]').click();
 await expect(page.locator('#ch7HouseDetail')).toContainText('मकर');
 await expect(page.locator('#ch7HouseDetail')).toContainText('शनि');
 await expect(page.locator('#ch7HouseDetail')).toContainText('मङ्गल');
 await expect(page.locator('#ch7HouseDetail')).toContainText('बृहस्पति');
 await page.locator('#ch7HouseButtons button[data-house="2"]').click();
 await expect(page.locator('#ch7HouseDetail')).toContainText('नोटमा ग्रहस्थिति दिइएको छैन');
});

test('Chapter 7: evidence-based interpretation provides accurate feedback',async({page})=>{
 await page.goto(chapter(7));
 await expect(page.locator('#ch7ReasonChoices input')).toHaveCount(3);
 await page.locator('#ch7ReasonChoices input[value="1"]').check();
 await page.locator('#ch7ReasonCheck').click();
 await expect(page.locator('#ch7ReasonFeedback')).toContainText('सही तर्क');
 await expect(page.locator('#ch7ReasonFeedback')).toContainText('शनि');
 await page.locator('#ch7ReasonQuestion').selectOption('aspects');
 await page.locator('#ch7ReasonChoices input[value="0"]').check();
 await page.locator('#ch7ReasonCheck').click();
 await expect(page.locator('#ch7ReasonFeedback')).toContainText('बृहस्पति');
 await page.locator('#ch7ReasonQuestion').selectOption('limits');
 await page.locator('#ch7ReasonChoices input[value="0"]').check();
 await page.locator('#ch7ReasonCheck').click();
 await expect(page.locator('#ch7ReasonFeedback')).toContainText('स्रोतसँग मिलेन');
});

test('Chapter 7: chart and house-lord selector are explicitly distinct',async({page})=>{
 await page.goto(chapter(7));
 await expect(page.locator('#chapter7')).toContainText('मेष लग्नको स्थिर अभ्यास उदाहरण');
 await page.locator('#ch7Asc').selectOption('7');
 await page.locator('#ch7HouseButtons button[data-house="10"]').click();
 await expect(page.locator('#ch7HouseDetail')).toContainText('मकर');
 await expect(page.locator('#ch7HouseDetail')).toContainText('मङ्गल');
});

test('Chapter 7: North Indian chart uses four central diamonds and eight corner triangles',async({page})=>{
 await page.goto(chapter(7));
 const expected={
  1:'200,0 300,100 200,200 100,100',
  4:'0,200 100,100 200,200 100,300',
  7:'200,400 100,300 200,200 300,300',
  10:'400,200 300,100 200,200 300,300'
 };
 for(const [house,points] of Object.entries(expected)){
  await expect(page.locator('#ch7Chart [data-house="'+house+'"] polygon')).toHaveAttribute('points',points);
 }
 await expect(page.locator('#ch7Chart polygon.ch7-chart-house')).toHaveCount(12);
 await page.locator('#ch7Chart [data-house="4"]').click();
 await expect(page.locator('#ch7HouseDetail')).toContainText('कर्कट');
 await expect(page.locator('#ch7HouseDetail')).toContainText('बृहस्पति');
});

test('Chapter 8: inclusive kinship counting and quiz',async({page})=>{
 await page.goto(chapter(8));
 await expect(page.locator('#chapter8')).toBeVisible();
 await expect(page.locator('#ch8Result')).toContainText('६औँ भाव');
 await page.locator('[data-ch8-example="spouse"]').click();
 await expect(page.locator('#ch8Result')).toContainText('८औँ भाव');
 await page.locator('[data-ch8-example="father"]').click();
 await expect(page.locator('#ch8Result')).toContainText('१२औँ भाव');
 await page.locator('#ch8Quiz input[value="10"]').check();
 await page.locator('#ch8Quiz button[type="submit"]').click();
 await expect(page.locator('#ch8Feedback')).toContainText('सही');
});

test('Chapter 8: inheritance source boundaries and family traditions quiz',async({page})=>{
 await page.goto(chapter(8));
 await expect(page.locator('#chapter8')).toContainText('८.३ · पैतृक सम्पत्ति');
 await expect(page.locator('#chapter8')).toContainText('८.४ · पारिवारिक संस्कार');
 await page.locator('#ch8SourceQuiz input[value="b"]').check();
 await page.locator('#ch8SourceQuiz button[type="submit"]').click();
 await expect(page.locator('#ch8SourceFeedback')).toContainText('सही');
});

test('Chapter 8.5: fourth-house Moon lesson and quiz',async({page})=>{
 await page.goto(chapter(8));
 await expect(page.locator('#chapter8')).toContainText('८.५ · सुख: चौथो भाव र चन्द्र');
 await expect(page.locator('#chapter8')).toContainText('मेषमा शनि (नीच)');
 await page.locator('#ch8ComfortQuiz input[value="a"]').check();
 await page.locator('#ch8ComfortQuiz button[type="submit"]').click();
 await expect(page.locator('#ch8ComfortFeedback')).toContainText('सही');
});

test('Chapter 8.6: sibling lesson and Mars-reference house calculation',async({page})=>{
 await page.goto(chapter(8));
 await expect(page.locator('#chapter8')).toContainText('८.६ · भाइबहिनी');
 await expect(page.locator('#ch8SiblingResult')).toContainText('८औँ भाव');
 await page.locator('#ch8MarsHouse').selectOption('12');
 await expect(page.locator('#ch8SiblingResult')).toContainText('२औँ भाव');
 await page.locator('#ch8SiblingOrder').selectOption('5');
 await expect(page.locator('#ch8SiblingResult')).toContainText('४औँ भाव');
 await page.locator('#ch8SiblingQuiz input[value="8"]').check();
 await page.locator('#ch8SiblingQuiz button[type="submit"]').click();
 await expect(page.locator('#ch8SiblingFeedback')).toContainText('सही');
});

test('Chapter 8.7: residence and relocation lesson with source-rule quiz',async({page})=>{
 await page.goto(chapter(8));
 await expect(page.locator('#chapter8')).toContainText('८.७ · घर, जग्गा र बसाइ');
 await expect(page.locator('#chapter8')).toContainText('बाध्यात्मक बसाइ');
 await expect(page.locator('#chapter8')).toContainText('स्वेच्छिक बसाइ');
 await page.locator('#ch8ResidenceQuiz input[value="b"]').check();
 await page.locator('#ch8ResidenceQuiz button[type="submit"]').click();
 await expect(page.locator('#ch8ResidenceFeedback')).toContainText('सही');
});

test('Chapter 8.8: sixth-house conflict lesson and example quiz',async({page})=>{
 await page.goto(chapter(8));
 await expect(page.locator('#chapter8')).toContainText('८.८ · शत्रु को हुन्छ?');
 await expect(page.locator('#chapter8')).toContainText('छैटौँ भाव (रिपु स्थान)');
 await expect(page.locator('#chapter8')).toContainText('धन र दाम्पत्य');
 await page.locator('#ch8ConflictQuiz input[value="a"]').check();
 await page.locator('#ch8ConflictQuiz button[type="submit"]').click();
 await expect(page.locator('#ch8ConflictFeedback')).toContainText('सही');
});

test('Chapter 8: final eight-question assessment gives explanations and resets',async({page})=>{
 await page.goto(chapter(8));
 await expect(page.locator('#ch8AssessmentQuestions fieldset')).toHaveCount(8);
 const answers=['1','1','1','0','1','1','1','0'];
 for(let i=0;i<answers.length;i++)await page.locator('input[name="ch8assessment'+i+'"][value="'+answers[i]+'"]').check();
 await page.locator('#ch8Assessment button[type="submit"]').click();
 await expect(page.locator('#ch8AssessmentSummary')).toContainText('८ / ८');
 await expect(page.locator('#ch8AssessmentFeedback0')).toContainText('अध्याय ८, खण्ड ८.१, पृष्ठ ९०');
 await page.locator('#ch8AssessmentReset').click();
 await expect(page.locator('#ch8AssessmentSummary')).toContainText('८ प्रश्नको उत्तर छान्नुहोस्');
 await expect(page.locator('#ch8Assessment input:checked')).toHaveCount(0);
});

test('Chapter 8 design: navigation targets and public attribution policy',async({page})=>{
 await page.goto(chapter(8));
 await expect(page.locator('#chapter8')).toBeVisible();
 await expect(page.locator('.ch8-contents-links a')).toHaveCount(9);
 for(let i=1;i<=8;i++)await expect(page.locator('#ch8-lesson-'+i)).toHaveCount(1);
 await expect(page.locator('#ch8AssessmentPanel')).toBeVisible();
 await expect(page.locator('#chapter8')).not.toContainText('गुरुजी');
});

test('Chapter 8 mobile lesson menu is accessible and closes after navigation',async({page})=>{
 await page.setViewportSize({width:375,height:812});
 await page.goto(chapter(8));
 const toggle=page.locator('.ch8-nav-toggle');
 await expect(toggle).toBeVisible();
 await expect(toggle).toHaveAttribute('aria-expanded','false');
 await toggle.click();
 await expect(toggle).toHaveAttribute('aria-expanded','true');
 await expect(page.locator('#ch8LessonLinks a')).toHaveCount(9);
 await page.locator('#ch8LessonLinks a[href="#ch8-lesson-5"]').click();
 await expect(toggle).toHaveAttribute('aria-expanded','false');
 await expect(page.locator('#ch8-lesson-5')).toBeVisible();
});

test('Chapter 2: incomplete submission returns to unanswered question', async ({ page }) => {
 await page.goto(chapter(2));
 await page.getByRole('tab',{name:'परीक्षा'}).click();
 await page.locator('#chapter2ExamForm button[type="submit"]').click();
 await expect(page.locator('#examResults')).toContainText('बाँकी 20 प्रश्नको उत्तर');
 await expect(page.locator('#chapter2ExamQuestions fieldset.exam-question:not([hidden])')).toHaveCount(1);
 await expect(page.locator('#chapter2ExamQuestions fieldset.exam-question').first()).toBeFocused();
});

test('Chapter 3: incomplete submission and result navigation', async ({ page }) => {
 await page.goto(chapter(3));
 await page.getByRole('tab',{name:'परीक्षा'}).click();
 await page.locator('#chapter3ExamForm button[type="submit"]').click();
 await expect(page.locator('#chapter3Results')).toContainText('बाँकी 15 प्रश्नको उत्तर');
 await expect(page.locator('#chapter3ExamQuestions fieldset.exam-question:not([hidden])')).toHaveCount(1);
 await expect(page.locator('#chapter3ExamQuestions fieldset.exam-question').first()).toBeFocused();
});

test('Chapter 8: incomplete final assessment announces status and focuses first unanswered question', async ({ page }) => {
 await page.goto(chapter(8));
 const status=page.locator('#ch8AssessmentSummary');
 await expect(status).toHaveAttribute('role','status');
 await expect(status).toHaveAttribute('aria-live','polite');
 await page.locator('#ch8Assessment button[type="submit"]').click();
 await expect(status).toContainText('सबै प्रश्नको उत्तर');
 await expect(page.locator('#ch8AssessmentQuestions fieldset').first()).toBeFocused();
});

test('Chapter 3: keyboard Home and End select the appropriate learning tabs', async ({ page }) => {
 await page.goto(chapter(3));
 const lesson=page.getByRole('tab',{name:'पाठ'});
 const quiz=page.getByRole('tab',{name:'परीक्षा'});
 await lesson.focus();
 await page.keyboard.press('End');
 await expect(quiz).toHaveAttribute('aria-selected','true');
 await expect(quiz).toBeFocused();
 await page.keyboard.press('Home');
 await expect(lesson).toHaveAttribute('aria-selected','true');
 await expect(lesson).toBeFocused();
});

test('Chapter 2: result heading receives focus and reset clears previous result',async({page})=>{
 await page.goto(chapter(2));
 await page.getByRole('tab',{name:'परीक्षा'}).click();
 for(let i=0;i<20;i++){
  await page.locator('#chapter2ExamQuestions input[name="chapter2q'+i+'"][value="0"]').check();
  if(i<19)await page.locator('#chapter2ExamQuestions + .exam-stepper button').last().click();
 }
 await page.locator('#chapter2ExamForm button[type="submit"]').click();
 await expect(page.locator('#examResults h3')).toBeFocused();
 await expect(page.locator('#examResults')).toBeVisible();
 await page.locator('#examReset').click();
 await expect(page.locator('#examResults')).toBeHidden();
});

test('Chapter 3: result heading receives focus and reset clears previous result',async({page})=>{
 await page.goto(chapter(3));
 await page.getByRole('tab',{name:'परीक्षा'}).click();
 for(let i=0;i<15;i++){
  await page.locator('#chapter3ExamQuestions input[name="ch3q'+i+'"][value="0"]').check();
  if(i<14)await page.locator('#chapter3ExamQuestions + .exam-stepper button').last().click();
 }
 await page.locator('#chapter3ExamForm button[type="submit"]').click();
 await expect(page.locator('#chapter3Results h3')).toBeFocused();
 await page.locator('#chapter3Reset').click();
 await expect(page.locator('#chapter3Results')).toBeHidden();
});


test('Chapter 9: dashboard entry and source-based lessons are accessible', async ({ page }) => {
 await page.goto(base);
 await expect(page.locator('.chapter-card[data-chapter="9"]')).toBeVisible();
 await page.locator('.chapter-card[data-chapter="9"]').click();
 await expect(page.locator('#chapter9')).toBeVisible();
 await expect(page.locator('#ch9-lesson')).toBeVisible();
 await expect(page.locator('#ch9-limits')).toBeVisible();
 await expect(page.locator('#chapter9 .ch9-local-nav a')).toHaveCount(10);
});

test('Chapter 9: incomplete and complete source-comprehension quiz', async ({ page }) => {
 await page.goto(chapter(9));
 const form=page.locator('#ch9Quiz');
 await form.getByRole('button',{name:'उत्तर जाँच्नुहोस्'}).click();
 await expect(page.locator('#ch9Feedback')).toContainText('पाँचवटै प्रश्न');
 await expect(form.locator('fieldset').first()).toBeFocused();
 await form.locator('input[name="ch9q"][value="a"]').check();
 await form.locator('input[name="ch9q2"][value="b"]').check();
 await form.locator('input[name="ch9q3"][value="c"]').check();
 await form.locator('input[name="ch9q4"][value="a"]').check();
 await form.locator('input[name="ch9q5"][value="b"]').check();
 await form.getByRole('button',{name:'उत्तर जाँच्नुहोस्'}).click();
 await expect(page.locator('#ch9Feedback')).toContainText('५ / ५');
 await expect(page.locator('#ch9Feedback')).toBeFocused();
});


test('Chapter 9: worked example follows source house-sign arithmetic', async ({ page }) => {
 await page.goto(chapter(9));
 await expect(page.locator('#ch9WorkedResult')).toContainText('मेष लग्न · लग्नेश मङ्गल');
 await page.locator('#ch9Ascendant').selectOption('5');
 await page.locator('#ch9LordHouse').selectOption('9');
 await expect(page.locator('#ch9WorkedResult')).toContainText('सिंह लग्न · लग्नेश सूर्य');
 await expect(page.locator('#ch9WorkedResult')).toContainText('मेष राशि (अङ्क १)');
 await page.locator('#ch9Ascendant').selectOption('9');
 await page.locator('#ch9LordHouse').selectOption('1');
 await expect(page.locator('#ch9WorkedResult')).toContainText('धनु लग्न · लग्नेश बृहस्पति');
 await expect(page.locator('#ch9WorkedResult')).toContainText('धनु राशि (अङ्क ९)');
});


test('Chapter 9: ascendant occupancy exercise handles empty, one and many planets', async ({ page }) => {
 await page.goto(chapter(9));
 const output=page.locator('#ch9OccupancyResult');
 await expect(output).toContainText('लग्न खाली छ');
 await expect(page.locator('#ch9OccupancyDetail')).toBeHidden();
 await page.locator('input[name="ch9Occupancy"][value="one"]').check();
 await expect(output).toContainText('लग्नमा एउटा ग्रह: सूर्य');
 await page.locator('#ch9OccupantPlanet').selectOption('शनि');
 await expect(output).toContainText('अनुशासित');
 await page.locator('input[name="ch9Occupancy"][value="many"]').check();
 await expect(output).toContainText('कुन ग्रह बलवान् हो भन्ने यो अभ्यासले निर्धारण गर्दैन');
 await page.locator('input[name="ch9Occupancy"][value="none"]').check();
 await expect(page.locator('#ch9OccupancyDetail')).toBeHidden();
});


test('Chapter 9: strength indicators distinguish sign dignity from house class', async ({ page }) => {
 await page.goto(chapter(9));
 const result=page.locator('#ch9StrengthResult');
 await expect(result).toContainText('उच्च');
 await expect(result).toContainText('केन्द्र');
 await page.locator('#ch9StrengthStatus').selectOption('debilitated');
 await page.locator('#ch9StrengthHouse').selectOption('9');
 await expect(result).toContainText('नीच');
 await expect(result).toContainText('त्रिकोण');
 await expect(result).toContainText('दुई छुट्टाछुट्टै सङ्केत');
 await page.locator('#ch9StrengthHouse').selectOption('8');
 await expect(result).toContainText('दुःस्थान');
 await page.locator('#ch9StrengthStatus').selectOption('neutral');
 await expect(result).toContainText('पर्याप्त विवरण छैन');
});


test('Chapter 9: integrated study sequence updates without claiming Moon or strength evidence', async ({ page }) => {
 await page.goto(chapter(9));
 const summary=page.locator('#ch9SequenceResult');
 await expect(summary).toContainText('मेष लग्न');
 await expect(summary).toContainText('चन्द्रको राशि उपलब्ध छैन');
 await page.locator('#ch9Ascendant').selectOption('5');
 await page.locator('#ch9LordHouse').selectOption('9');
 await expect(summary).toContainText('सिंह लग्न');
 await expect(summary).toContainText('मेष');
 await page.locator('input[name="ch9Occupancy"][value="many"]').check();
 await expect(summary).toContainText('लग्नमा धेरै ग्रह छन्');
 await page.locator('#ch9StrengthStatus').selectOption('debilitated');
 await expect(summary).toContainText('नीच');
 await expect(summary).toContainText('वास्तविक राशिगत बल हो भनेर पुष्टि गरिएको छैन');
 await page.locator('#ch9MoonSign').selectOption('1');
 await expect(summary).toContainText('चन्द्र मेष राशिमा र ९औँ भावमा छ');
});


test('Chapter 9: Moon house calculation responds to ascendant and Moon sign', async ({ page }) => {
 await page.goto(chapter(9));
 const result=page.locator('#ch9MoonResult');
 await expect(result).toContainText('भाव गणना गरिएको छैन');
 await page.locator('#ch9MoonSign').selectOption('9');
 await expect(result).toContainText('चन्द्र रहेको भाव: ९');
 await page.locator('#ch9Ascendant').selectOption('5');
 await expect(result).toContainText('चन्द्र रहेको भाव: ५');
 await page.locator('#ch9MoonSign').selectOption('1');
 await expect(result).toContainText('चन्द्र रहेको भाव: ९');
 await expect(page.locator('#ch9SequenceResult')).toContainText('चन्द्र मेष राशिमा र ९औँ भावमा छ');
});


test('Chapter 9: Moon lesson precedes combined summary and controls are accessible', async ({ page }) => {
 await page.goto(chapter(9));
 const moon=page.locator('#ch9-moon');
 const sequence=page.locator('#ch9-sequence');
 await expect(moon).toBeVisible();
 await expect(sequence).toBeVisible();
 const moonBeforeSequence=await moon.evaluate(el => Boolean(el.compareDocumentPosition(document.getElementById('ch9-sequence')) & Node.DOCUMENT_POSITION_FOLLOWING));
 expect(moonBeforeSequence).toBe(true);
 await expect(page.locator('#chapter9 .ch9-local-nav a')).toHaveCount(10);
 await expect(page.locator('#ch9MoonSign')).toHaveAccessibleName('चन्द्र रहेको राशि');
 await expect(page.locator('#ch9Ascendant')).toHaveAccessibleName('लग्न राशि');
});


test('Chapter 9: narrow viewport keeps exercise controls within screen', async ({ page }) => {
 await page.setViewportSize({width:390,height:844});
 await page.goto(chapter(9));
 for (const selector of ['#ch9Ascendant','#ch9LordHouse','#ch9StrengthStatus','#ch9MoonSign','#ch9SequenceResult']) {
  const element=page.locator(selector);
  await expect(element).toBeVisible();
  const rect=await element.boundingBox();
  expect(rect).not.toBeNull();
  expect(rect.x).toBeGreaterThanOrEqual(-1);
  expect(rect.x+rect.width).toBeLessThanOrEqual(391);
 }
});

test('Chapter 9: light and dark modes provide readable exercise surfaces', async ({ page }) => {
 await page.goto(chapter(9));
 for (const theme of ['light','dark']) {
  await page.evaluate(value => document.documentElement.setAttribute('data-theme',value),theme);
  for (const selector of ['#ch9MoonSign','#ch9StrengthStatus','#ch9SequenceResult','#ch9WorkedResult']) {
   const colors=await page.locator(selector).evaluate(el => {
    const c=getComputedStyle(el);
    return {color:c.color,background:c.backgroundColor};
   });
   expect(colors.color).not.toBe(colors.background);
   expect(colors.background).not.toBe('rgba(0, 0, 0, 0)');
  }
 }
});


test('Chapters 8 and 9: previous-next chapter arrows and redesigned quiz', async ({ page }) => {
 await page.goto(chapter(8));
 await expect(page.locator('#chapter8 .chapter-pager-prev')).toHaveAttribute('href',/chapter=7/);
 await expect(page.locator('#chapter8 .chapter-pager-next')).toHaveAttribute('href',/chapter=9/);
 await expect(page.locator('#chapter8 .chapter-pager-prev')).toContainText('पछिल्लो अध्याय');
 await page.goto(chapter(9));
 await expect(page.locator('#chapter9')).toBeVisible();
 await expect(page.locator('#chapter9 .ch9-quiz-panel')).toBeVisible();
 await expect(page.locator('#chapter9 #ch9Quiz .ch7-choice')).toHaveCount(15);
 await expect(page.locator('#chapter9 .chapter-pager-prev')).toHaveAttribute('href',/chapter=8/);
 for(const theme of ['light','dark']){
  await page.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme);
  const quiz=page.locator('#ch9Quiz .ch7-choice').first();
  const style=await quiz.evaluate(el=>({color:getComputedStyle(el).color,background:getComputedStyle(el).backgroundColor}));
  expect(style.color).not.toBe(style.background);
  expect(style.background).not.toBe('rgba(0, 0, 0, 0)');
 }
});


test('All chapters: chapter navigation links resolve to existing chapter destinations', async ({ page }) => {
  for (let n = 1; n <= 15; n++) {
    await page.goto(chapter(n));
    await expect(page.locator('main')).toBeVisible();
    const nav = page.locator('main > .chapter-bottom-nav');
    await expect(nav).toBeVisible();
    const links = nav.locator('a[href*="chapter="]');
    const count = await links.count();
    expect(count, `Chapter ${n} should have a previous or next chapter link`).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const href = await links.nth(i).getAttribute('href');
      const target = Number(new URL(href, page.url()).searchParams.get('chapter'));
      expect(target, `Invalid navigation destination from chapter ${n}`).toBeGreaterThanOrEqual(1);
      expect(target, `Invalid navigation destination from chapter ${n}`).toBeLessThanOrEqual(15);
      expect(Math.abs(target - n), `Nonadjacent chapter link in chapter ${n}`).toBe(1);
    }
  }
});


test('Mobile chapter footer links meet minimum 44px touch height in both themes', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const theme of ['light', 'dark']) {
    for (let n = 1; n <= 15; n++) {
      await page.goto(chapter(n));
      await page.evaluate(value => document.documentElement.setAttribute('data-theme', value), theme);
      const links = page.locator('main > .chapter-bottom-nav a');
      await expect(links.first()).toBeVisible();
      const targets = await links.evaluateAll(nodes => nodes.map(el => {
        const r = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return { text: el.textContent.trim(), height: r.height, width: r.width, visible: style.display !== 'none' && style.visibility !== 'hidden' };
      }));
      for (const target of targets.filter(item => item.visible)) {
        expect(target.height, `Chapter ${n}, ${theme}: undersized footer touch target "${target.text}"`).toBeGreaterThanOrEqual(43.5);
        expect(target.width, `Chapter ${n}, ${theme}: narrow footer touch target "${target.text}"`).toBeGreaterThanOrEqual(43.5);
      }
    }
  }
});


test('Mobile quizzes: radio answers remain inside viewport and labels are usable', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const n of [7, 8, 9, 10, 11, 12, 13, 14, 15]) {
    await page.goto(chapter(n));
    const audit = await page.evaluate(() => {
      const radios = [...document.querySelectorAll('main input[type="radio"]')];
      const candidates = radios.map(input => input.closest('label')).filter(Boolean);
      const visible = candidates.filter(label => {
        const style = getComputedStyle(label);
        const rect = label.getBoundingClientRect();
        return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
      });
      return {
        radioCount: radios.length,
        labels: visible.slice(0, 80).map(label => {
          const rect = label.getBoundingClientRect();
          return { text: label.textContent.trim().slice(0, 40), left: rect.left, right: rect.right, height: rect.height };
        })
      };
    });
    expect(audit.radioCount, `Chapter ${n} should contain radio-answer controls`).toBeGreaterThan(0);
    for (const label of audit.labels) {
      expect(label.left, `Chapter ${n}: quiz answer extends left of screen`).toBeGreaterThanOrEqual(-3);
      expect(label.right, `Chapter ${n}: quiz answer extends right of screen`).toBeLessThanOrEqual(378);
      expect(label.height, `Chapter ${n}: quiz answer label too short`).toBeGreaterThanOrEqual(43.5);
    }
  }
});


test('Phone: chapter 7 quiz supports touch answer selection and submission', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(chapter(7));
  const form = page.locator('#ch7Quiz');
  await expect(form).toBeVisible();
  for (const [i, answer] of [1, 1, 0, 0, 1, 2, 1, 2].entries()) {
    const radio = form.locator(`input[name="ch7q${i}"][value="${answer}"]`);
    await radio.check();
    await expect(radio).toBeChecked();
  }
  await form.locator('button[type="submit"]').click();
  await expect(page.locator('#ch7Feedback')).toContainText('प्राप्त अङ्क:');
  const width = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth }));
  expect(width.content).toBeLessThanOrEqual(width.viewport + 2);
});

test('Phone: chapter 9 quiz supports touch selection, validation and scoring', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(chapter(9));
  const form = page.locator('#ch9Quiz');
  await form.getByRole('button', { name: 'उत्तर जाँच्नुहोस्' }).click();
  await expect(page.locator('#ch9Feedback')).toContainText('पाँचवटै प्रश्न');
  for (const [name, answer] of [['ch9q','a'],['ch9q2','b'],['ch9q3','c'],['ch9q4','a'],['ch9q5','b']]) {
    const radio = form.locator(`input[name="${name}"][value="${answer}"]`);
    await radio.check();
    await expect(radio).toBeChecked();
  }
  await form.getByRole('button', { name: 'उत्तर जाँच्नुहोस्' }).click();
  await expect(page.locator('#ch9Feedback')).toContainText('५ / ५');
});


test('Phone: chapter 8 kinship calculator and source quiz respond to touch', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(chapter(8));
  await page.locator('[data-ch8-example="spouse"]').click();
  await expect(page.locator('#ch8Result')).toContainText('८औँ भाव');
  const answer = page.locator('#ch8SourceQuiz input[value="b"]');
  await answer.check();
  await expect(answer).toBeChecked();
  await page.locator('#ch8SourceQuiz button[type="submit"]').click();
  await expect(page.locator('#ch8SourceFeedback')).toContainText('सही');
});


test('Phone: chapters 10–15 assessments accept answers and show results', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const feedbackIds = { 10: '#ch10Feedback', 11: '#ch11Feedback', 12: '#ch12Result', 13: '#ch13Result', 14: '#ch14Result', 15: '#ch15Result' };
  for (const n of [10, 11, 12, 13, 14, 15]) {
    await page.goto(chapter(n));
    const form = page.locator(`#ch${n}Quiz`);
    await expect(form).toBeVisible();
    const groups = form.locator('fieldset');
    const count = await groups.count();
    expect(count, `Chapter ${n} assessment has questions`).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const first = groups.nth(i).locator('input[type="radio"]').first();
      await first.check();
      await expect(first).toBeChecked();
    }
    await form.locator('button[type="submit"]').click();
    await expect(page.locator(feedbackIds[n])).not.toBeEmpty();
    await form.locator('button[type="reset"]').click();
    await expect(form.locator('input[type="radio"]:checked')).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `Chapter ${n} quiz overflows phone screen`).toBeLessThanOrEqual(2);
  }
});
