insert into public.learning_modules (slug,title,description,position,is_published) values
('plan','Plan','Turn a website idea into a clear, achievable brief.',1,true),
('prompt','Prompt','Learn to write useful, testable instructions for AI.',2,true),
('design','Design','Plan page structure, hierarchy and visual consistency.',3,true),
('build','Build','Understand HTML, CSS and the files in your website.',4,true),
('test','Test','Review functionality, responsiveness and accessibility.',5,true),
('deploy','Deploy','Publish a static website and verify the live result.',6,true),
('reflect','Reflect','Explain what you built and capture portfolio evidence.',7,true)
on conflict (slug) do nothing;

-- Each lesson contains actionable teaching, a worked example and a mini-exercise.
-- Seed is idempotent and will not overwrite edits made by administrators.
insert into public.lessons (module_id, slug, title, summary, content, position, is_published)
select m.id, x.slug, x.title, x.summary,
  jsonb_build_object('sections', jsonb_build_array(x.body, x.tip), 'example', x.example, 'exercise', x.exercise),
  x.position, true
from (values
 ('plan','plan-audience','Know who your website serves','Match the site to a real visitor.',
  'Before choosing colors or frameworks, describe who will visit, what problem brings them here and what they should be able to do in 30 seconds.',
  'Write a single sentence: This website helps [audience] to [goal] by [action]. Test the sentence with a friend.',
  'A tutoring website helps parents compare lesson levels and request a trial class.',
  'Describe two specific visitor needs and one clear call to action.',1),
 ('plan','plan-scope','Choose a realistic first release','Keep a small website manageable.',
  'A first version should deliver one useful outcome with only essential pages. A contact form requiring email or a paid checkout may need a backend; prefer a simple link at first.',
  'Write must-have and later lists. Move anything that depends on passwords, payments or databases to the later list.',
  'A small cafe site needs Home, Menu and Location. Loyalty points can wait.',
  'List three essential pages and two features that can wait.',2),
 ('prompt','prompt-anatomy','The anatomy of a useful AI prompt','Give clear context and testable outcomes.',
  'Strong prompts identify a role, a concrete objective, the audience, requirements, constraints, output format and acceptance criteria. Clear requirements reduce rework.',
  'Ask for an explanation of the generated files and check output rather than trusting it automatically.',
  'Act as a front-end mentor. Write semantic HTML for a cafe homepage. Use a header, menu section and contact details. Return index.html and style.css. The result must work on mobile.',
  'Rewrite: Make me a cool website. Add an audience, two requirements and one acceptance test.',1),
 ('prompt','prompt-iteration','Improve prompts with evidence','Use small changes and observable tests.',
  'Treat a generated answer as a draft. Compare it with the acceptance criteria, identify one missing requirement and ask the model for a targeted revision.',
  'Record what changed and whether the revision fixed the issue. Never paste passwords or private customer information into prompts.',
  'The heading overlaps on phones under 375px. Update the CSS for small screens without changing the desktop layout.',
  'Write a follow-up prompt that fixes a broken mobile menu and defines how you will verify the fix.',2),
 ('design','design-hierarchy','Organize content for scanning','Guide attention with hierarchy.',
  'Visitors scan before reading. Use one clear main heading, meaningful subheadings, short paragraphs and a primary action. Group related content into sections.',
  'Create a wireframe with a header, introductory section, two content sections and footer before writing code.',
  'An event page begins with date, venue, title and Register button before speaker biographies.',
  'Sketch a homepage and label the most important action.',1),
 ('design','design-accessibility','Design for different visitors','Contrast, readable text and visible focus.',
  'Readable contrast, large enough touch targets, consistent spacing, useful link labels and visible keyboard focus make a website easier for more people to use.',
  'Do not use color alone to convey meaning. Test navigation with the Tab key and zoom the page to 200 percent.',
  'A button reading Book a trial class is more useful than Click here.',
  'Inspect your wireframe for one contrast problem and one unclear link.',2),
 ('build','build-semantic-html','Write meaningful HTML','Use semantic structure before styling.',
  'HTML describes document meaning. Use header, nav, main, section and footer. Choose headings in order and use real links for navigation and buttons for actions.',
  'Image alt text should describe informative images; decorative images may use empty alt text.',
  '<main><h1>Our menu</h1><section><h2>Breakfast</h2><p>Fresh daily.</p></section></main>',
  'Draft an HTML outline with one h1 and two h2 headings.',1),
 ('build','build-responsive-css','Build a responsive stylesheet','Make mobile layouts comfortable.',
  'CSS controls presentation. Start with a flexible single-column layout, use relative units and add a media query when a larger screen has room for columns.',
  'Avoid fixed pixel widths for full-page sections. Test at narrow and wide viewport sizes and check for horizontal scrolling.',
  '.cards { display: grid; gap: 1rem; } @media (min-width: 48rem) { .cards { grid-template-columns: repeat(2, 1fr); } }',
  'Write one responsive rule for a card layout and test it at 375px.',2),
 ('test','test-navigation','Check your website behavior','Test every link and button.',
  'Open every page in a browser. Follow internal links, confirm destinations, inspect empty images, and check forms for feedback and validation.',
  'A visual screenshot cannot prove that a button works. Keep a checklist with the outcome and notes.',
  'Home to About to Contact works; the footer link points to a missing page and must be fixed.',
  'Write five functional checks for your website and mark each pass or fail.',1),
 ('test','test-accessibility','Review basic accessibility','Use keyboard and semantic checks.',
  'Navigate with Tab and Shift+Tab. Confirm focus is visible, images have appropriate alt text, inputs have labels and headings are meaningful.',
  'Check at 200 percent zoom and with reduced motion where possible. Automated tools help, but manual checks remain necessary.',
  'A search field should have a visible label rather than relying only on placeholder text.',
  'Test your page using only the keyboard and document two findings.',2),
 ('deploy','deploy-static-host','Understand static hosting','Publish HTML and CSS without a server.',
  'A static website is a collection of files served directly to visitors. It can be hosted without running a Node.js backend. The main page is normally index.html.',
  'Never upload environment variables or access tokens into your public site files. Check relative file paths after publishing.',
  'Upload index.html, styles.css and assets/ to a static host; open the published URL and refresh twice.',
  'List the files your host must publish, and identify one secret that must stay private.',1),
 ('deploy','deploy-verification','Verify a public website','Check the actual published URL.',
  'Deployment is complete only when the public URL opens and the site behaves as expected. Test on a phone, refresh linked pages and verify the browser security indicator.',
  'Save the URL, deployment date and post-launch issues in your project notes.',
  'A published homepage loads, but one navigation link returns 404; correct the path and redeploy.',
  'Write four post-deployment tests and record how you would fix a broken asset link.',2),
 ('reflect','reflect-engineering-story','Explain your engineering choices','Turn the project into a case study.',
  'A clear portfolio case study explains the problem, users, your role, technology choices, challenges, test evidence and next steps. Interviewers value honest tradeoffs.',
  'Do not invent adoption numbers or claim production features that were never deployed.',
  'I used semantic HTML and responsive CSS for a cafe site because the launch scope was static. Manual mobile checks found and fixed an overflow bug.',
  'Write a five-sentence summary of your project and one decision you can defend.',1),
 ('reflect','reflect-next-steps','Plan a meaningful iteration','Separate feedback from speculation.',
  'Collect real feedback from a few people, note where users hesitate and prioritize fixes by impact and effort. Document what you would learn in the next release.',
  'Distinguish completed work from planned enhancements. Use a before-and-after example of one improvement.',
  'Three testers could not find contact details, so I moved the contact link into the main navigation.',
  'List two observed improvements and one future feature you intentionally postponed.',2)
) as x(module_slug,slug,title,summary,body,tip,example,exercise,position)
join public.learning_modules m on m.slug = x.module_slug
on conflict (slug) do nothing;

-- Seven short self-checks. Answer keys are not exposed in the learner REST view.
insert into public.quizzes (lesson_id, title, is_published)
select l.id, 'Check your understanding: ' || l.title, true from public.lessons l
where l.slug in ('plan-audience','prompt-anatomy','design-accessibility','build-semantic-html',
                 'test-navigation','deploy-static-host','reflect-engineering-story')
on conflict (lesson_id) do nothing;

insert into public.quiz_questions (quiz_id, question, options, correct_option, explanation, position)
select q.id, v.question, v.options::jsonb, v.answer, v.explanation, 1
from (values
 ('plan-audience','What should you define first?', '["A trendy font","Your main visitor and their goal","An animation"]', 1, 'Begin with the visitor and their need.'),
 ('prompt-anatomy','Which prompt is most useful?', '["Make it pretty","Build anything","Create a mobile-friendly cafe homepage with a header and menu, returning HTML and CSS"]', 2, 'Specific deliverables and acceptance criteria help evaluation.'),
 ('design-accessibility','Which link is clearer?', '["Click here","Book a trial class","More"]', 1, 'Descriptive link labels communicate their destination.'),
 ('build-semantic-html','Which element contains primary page content?', '["main","b","br"]', 0, 'The main element identifies primary content.'),
 ('test-navigation','What proves a navigation link works?', '["It looks clickable","It has a hover animation","You open it and confirm the destination"]', 2, 'Test actual behavior instead of visual appearance.'),
 ('deploy-static-host','Which file should a static host normally serve as the homepage?', '[".env.local","index.html","node_modules"]', 1, 'A static site normally starts with index.html.'),
 ('reflect-engineering-story','Which claim belongs in a case study?', '["We had 1 million users without measurement","All AI output is secure","We tested mobile layouts and fixed a documented overflow issue"]', 2, 'Case studies must describe verifiable work.')
) as v(slug,question,options,answer,explanation)
join public.lessons l on l.slug = v.slug
join public.quizzes q on q.lesson_id = l.id
on conflict (quiz_id, position) do nothing;

insert into public.site_templates (slug,title,description,html,css,is_published) values (
  'starter-portfolio', 'Starter Portfolio',
  'A semantic HTML/CSS portfolio starter with an introduction, projects and contact section.',
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My Portfolio</title><link rel="stylesheet" href="styles.css"></head><body><header><nav><a href="#home">Home</a><a href="#projects">Projects</a><a href="#contact">Contact</a></nav></header><main id="home"><h1>Hello, I am Alex</h1><p>I create useful websites.</p><section id="projects"><h2>My projects</h2><p>My first website project goes here.</p></section><section id="contact"><h2>Get in touch</h2><a href="mailto:hello@example.com">Email me</a></section></main><footer>Made with care.</footer></body></html>',
  'body{font-family:system-ui,sans-serif;line-height:1.7;max-width:850px;margin:auto;padding:2rem;color:#172033}nav{display:flex;gap:1.5rem}section{padding-block:3rem}a{color:#4055d5}', true
) on conflict (slug) do nothing;
