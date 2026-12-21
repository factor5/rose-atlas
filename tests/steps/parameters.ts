import { defineParameterType } from 'playwright-bdd';

// {текст}: text in Bulgarian quotation marks, as in „Профил“.
defineParameterType({
  name: 'текст',
  regexp: /„([^“]*)“/,
  transformer: (s: string) => s,
});
