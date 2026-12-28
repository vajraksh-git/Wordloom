import { Navigate, type RouteObject } from 'react-router-dom'
import { LandingPage } from '@/features/landing/LandingPage'
import { ExpressPage } from '@/features/express/ExpressPage'
import { LearnPage } from '@/features/learn/LearnPage'
import { LessonPlayer, StoryStudio } from '@/features/learn/LessonPlayer'
import { StudyPage } from '@/features/learn/StudyPage'
import { stories } from '@/domain/learning/stories'
import { soundLesson, wordLesson } from '@/domain/learning/lessons'
import { GrammarPage } from '@/features/grammar/GrammarPage'
import { CheckPage } from '@/features/check/CheckPage'
import { EducatorPage } from '@/features/educator/EducatorPage'
import { AccessibilityPanel } from '@/features/settings/AccessibilityPanel'
import { AboutPage } from '@/features/about/AboutPage'
import { AppShell, LearnerShell } from './Shell'

export const routes: RouteObject[] = [{
  element: <AppShell />,
  children: [
    { index: true, element: <LandingPage /> },
    {
      element: <LearnerShell />,
      children: [
        { path: 'express', element: <ExpressPage /> },
        { path: 'learn', element: <LearnPage /> },
        { path: 'learn/study', element: <StudyPage /> },
        ...stories.map(story => ({
          path: 'learn/story/' + story.id, element: <StoryStudio key={story.id} topic={story.id} />,
        })),
        { path: 'learn/letters', element: <LessonPlayer key="letters" steps={soundLesson} /> },
        { path: 'learn/words', element: <LessonPlayer key="words" steps={wordLesson} /> },
        { path: 'learn/grammar', element: <GrammarPage /> },
        { path: 'learn/check', element: <CheckPage /> },
      ],
    },
    { path: 'educator', element: <EducatorPage /> },
    { path: 'settings', element: <AccessibilityPanel /> },
    { path: 'about', element: <AboutPage /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ],
}]
