import { Link } from 'react-router-dom'

const references = [
  ['Caron, Light and McNaughton (2023) · Adapted letter-sound instruction',
    'https://pure.psu.edu/en/publications/effects-of-adapted-letter-sound-correspondence-instruction-with-o/'],
  ['Early reading interventions for children using AAC · Systematic review',
    'https://link.springer.com/article/10.1007/s40489-026-00593-7'],
  ['Caron, Light and McNaughton (2021) · Single-word reading with AAC',
    'https://pure.psu.edu/en/publications/effects-of-a-literacy-feature-in-an-augmentative-and-alternative-/'],
  ['AAC Learning Center · Transition to Literacy and sight words',
    'https://aac-learning-center.org/educational-resources/transition-to-literacy-t2l-sight-word/'],
  ['AAC Literacy · Decoding instruction', 'https://aacliteracy.aac-learning-center.org/index.php/page/show/id/7/index.html'],
  ['ASHA and the National Joint Committee · AAC guidance', 'https://www.asha.org/NJC/AAC/'],
  ['Overcoming barriers to literacy for people who use AAC (2025)',
    'https://www.tandfonline.com/doi/abs/10.1080/07434618.2025.2502032'],
  ['W3C · Web Content Accessibility Guidelines 2.2', 'https://www.w3.org/TR/WCAG22/'],
]

const link = 'inline-flex min-h-(--target-size) items-center underline underline-offset-4'

export function AboutPage() {
  return (
    <article className="research-article">
      <h1 className="text-3xl font-semibold">Research and accessibility</h1>
      <p>Wordloom is an unvalidated educational prototype for learners who use augmentative and alternative
        communication (AAC). Everyone can use Express, including its pictures and free text, at any reading level.</p>
      <section className="grid gap-3 border-t border-line pt-6">
        <h2 className="text-2xl font-semibold">What informed the design</h2>
        <p>In a small 2021 study, Caron and colleagues explored how text and speech paired with AAC symbols
          could support learning individual words. The four participants improved on the words they practiced.
          Wordloom uses its own activities and picture support rules. Its learning effects remain untested.</p>
        <p>Matching familiar printed words to pictures gives a narrow view of recognition. Reading unfamiliar
          words also involves decoding. The scene activities require visual access to the choices.</p>
        <p>Adapted letter-sound instruction has used modelling, guided practice and independent choices.
          A review of small studies found varied results for reading new words. Wordloom offers those stages
          with separate opportunities to try a new word or sentence. Learners choose where to start.</p>
      </section>
      <section className="grid gap-3 border-t border-line pt-6">
        <h2 className="text-2xl font-semibold">How checks work</h2>
        <p>Reading Lab uses 16 authored items covering words, spatial relationships, quantity and who follows whom.
          Each first written response without hints, audio or a revealed answer counts once. Skips, retries and
          practice stay outside accuracy. Insights reports two-choice and four-choice checks separately
          and shows percentages from three independent responses per group.</p>
        <p>These session results describe specific tasks. They cannot establish mastery, diagnose a condition
          or show learning over time. The example learner is fictional.</p>
        <h3 className="text-xl font-semibold">Lesson evidence</h3>
        <p>Educators supply the English sounds and confirm delivery. Repeating a sound is part of the task.
          Revealing the answer, using a hint or listening to a story counts as support. Letter choices,
          spelling from pictures, printed word matching and story questions have separate results.</p>
        <p>Transfer uses a new word with modelled letters or a new sentence after a story. New means first
          presented in this tab session. Familiarity elsewhere is unknown. Suggestions use repeated responses
          on different items. Learners can choose any activity and adjust picture support.</p>
        <p>Word models use US English sounds from Open Letter Sounds. Sound Lab checks require an educator.
          Fixed words, prompts and stories use local recordings. Composed messages use browser voices.</p>
        <h3 className="text-xl font-semibold">Picture support in Learning Studio</h3>
        <p>Three correct independent responses across at least two items for the same word and skill reduce
          picture support by one step. The current item set allows at most one automatic step per word and skill
          in a tab session. Later attempts on the same items count as retries. This rule is provisional.</p>
        <p>Choose any of the four study levels, from full picture to text practice. Show picture restores
          a picture immediately. Show pictures and Keep pictures override study settings across visits.
          A written check offers its own picture help. Pause / Break is available throughout learning.</p>
      </section>
      <section className="grid gap-3 border-t border-line pt-6">
        <h2 className="text-2xl font-semibold">Access and privacy</h2>
        <p>Use Settings for larger text, high contrast and reduced motion. Keyboard controls have visible focus.
          Preferences stay in the browser. Learning records stay in the tab and survive refresh. Communication
          drafts stay in memory. On shared devices, reset progress in Educator and close the tab when finished.</p>
        <p>Speech starts on request. Wordloom prefers a matching local voice when available.
          Some browser voices may send text to a remote service.</p>
        <div className="flex flex-wrap gap-4">
          <Link className={link} to="/settings">Accessibility settings</Link>
          <Link className={link} to="/educator">Wordloom Insights</Link>
        </div>
      </section>
      <section className="grid gap-3 border-t border-line pt-6">
        <h2 className="text-2xl font-semibold">Future evaluation</h2>
        <p>Planned work includes co-design with AAC users, communication partners and educators, followed by usability testing
          with accessible assent, consent and appropriate ethical oversight. A separate study could compare
          matched baseline instruction with optional support using new items and later retention checks.
          Evaluate helpfulness and access preferences separately from literacy outcomes.</p>
        <p>Screen choices depend on seeing the pictures and operating a target. A partner can offer objects,
          a different response method, a quieter setting or a break. Discuss those choices separately from
          the screen results. No gaze or camera data is collected.</p>
        <p>Chrome on Windows covered keyboard navigation, reduced motion and emulated phone and tablet layouts.
          Playback tests covered local audio and simulated browser speech. Physical devices, listening
          quality, switch access and eye-gaze access still need testing with learners.</p>
      </section>
      <section className="grid gap-3 border-t border-line pt-6">
        <h2 className="text-2xl font-semibold">References and credits</h2>
        <ul className="grid gap-2">
          {references.map(([title, url]) => <li key={url}><a className={link} href={url}>{title}</a></li>)}
        </ul>
        <p>Wordloom uses Mulberry Symbols by Steve Lee. Wordloom adapted the stop symbol and created the
          child illustration. The symbols and adaptations use the CC BY-SA 4.0 license.</p>
        <p>Wordloom created the word pictures and story backgrounds. The pond story layers the original
          Mulberry frog and duck symbols over the local artwork.</p>
        <div className="flex flex-wrap gap-4">
          <a className={link} href="/symbols/CREDITS.txt">Symbol credits</a>
          <a className={link} href="/audio/CREDITS.txt">Audio credits</a>
          <a className={link} href="https://creativecommons.org/licenses/by-sa/4.0/">License</a>
        </div>
      </section>
    </article>
  )
}
