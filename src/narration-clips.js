import { bonusClips } from './bonus-game.js';
import { gardenWords, gardenNumbers, gardenMath, gardenWelcome, gardenWordsComplete, gardenNumbersComplete, gardenWordIntro, gardenWordSuccess, gardenLetterIntro, gardenNumberIntro, gardenNumberReady, gardenNumberSuccess, gardenMathIntro, gardenMathCount, gardenMathSuccess, gardenTryAgain, gardenAnswerPrompt } from './garden-curriculum.js';
import { numbers, mathExercises, numberIntro, numberReady, numberSuccess, mathIntro, mathCountPrompt, mathSuccess, mathTryAgain, mathAnswerPrompt } from './math-curriculum.js';
import { letters, words, letterIntro, letterSuccess, wordSuccess, tracingHint, buildHint, wordReady, wordFeedback, wordBuildIntro, wordOrderHint, wordLockedHint } from './curriculum.js';
export const voicePreview = 'שלום חברים! בואו נצא להרפתקה באי האותיות והמספרים. כל אות היא קצת קסם!';
const clips = [
  ...bonusClips,
  ...letters.flatMap(letter => [
    { id:`${letter.id}-intro`, text:letterIntro(letter) },
    { id:`${letter.id}-name`, text:`${letter.name}. ${letter.word}` },
    { id:`${letter.id}-success`, text:letterSuccess(letter) },
  ]),
  ...words.flatMap(word => [
    { id:`word-${word.id}-intro`, text:wordBuildIntro(word) },
    { id:`word-${word.id}-name`, text:`זו המילה ${word.pointed}.` },
    { id:`word-${word.id}-success`, text:wordSuccess(word) },
  ]),
  ...words.flatMap(word=>[...word.text].map((_,index)=>wordFeedback(word,index))),
  ...words.flatMap(word=>[...word.text].map((_,index)=>({id:`word-order-${word.id}-${index}`,text:wordOrderHint(word,index)}))),
  ...numbers.flatMap(number=>[
    {id:`math-${number.id}-intro`,text:numberIntro(number)},
    {id:`math-${number.id}-name`,text:number.name},
    {id:`math-${number.id}-ready`,text:numberReady(number)},
    {id:`math-${number.id}-success`,text:numberSuccess(number)},
  ]),
  ...mathExercises.flatMap(exercise=>[
    {id:`math-${exercise.id}-intro`,text:mathIntro(exercise)},
    {id:`math-${exercise.id}-count`,text:mathCountPrompt(exercise)},
    {id:`math-${exercise.id}-success`,text:mathSuccess(exercise)},
  ]),
  ...gardenWords.flatMap(word=>[
    {id:`garden-intro-${word.id}`,text:gardenWordIntro(word)},
    {id:`garden-build-${word.id}`,text:wordBuildIntro(word)},
    {id:`garden-success-${word.id}`,text:gardenWordSuccess(word)},
    ...[...word.text].map((_,index)=>wordFeedback(word,index)),
    ...[...word.text].map((_,index)=>({id:`garden-order-${word.id}-${index}`,text:wordOrderHint(word,index)})),
    ...[...new Set([...word.text])].map(char=>gardenLetterIntro(word,letters.find(l=>l.letter===char))),
  ]),
  ...gardenNumbers.flatMap(number=>[
    {id:`garden-intro-${number.id}`,text:gardenNumberIntro(number)},
    {id:`garden-ready-${number.id}`,text:gardenNumberReady(number)},
    {id:`garden-success-${number.id}`,text:gardenNumberSuccess(number)},
  ]),
  ...gardenMath.flatMap(exercise=>[
    {id:`garden-intro-${exercise.id}`,text:gardenMathIntro(exercise)},
    {id:`garden-count-${exercise.id}`,text:gardenMathCount(exercise)},
    {id:`garden-success-${exercise.id}`,text:gardenMathSuccess(exercise)},
  ]),
  ...[gardenWelcome,gardenWordsComplete,gardenNumbersComplete,gardenTryAgain,gardenAnswerPrompt].map((text,index)=>({id:`garden-message-${index}`,text})),
  {id:'math-try-again',text:mathTryAgain},
  {id:'math-answer-prompt',text:mathAnswerPrompt},
  { id:'tracing-hint', text:tracingHint },
  { id:'word-locked-hint',text:wordLockedHint },
  { id:'build-hint', text:buildHint },
  { id:'word-ready', text:wordReady },
  { id:'voice-preview-numbers', text:voicePreview },
];

export const narrationClips = clips.filter((clip,index)=>clips.findIndex(other=>other.text===clip.text)===index);
