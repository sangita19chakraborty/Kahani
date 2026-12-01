import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
const Discover = lazy(() => import('./pages/Discover'))
const Community = lazy(() => import('./pages/Community'))
const Club = lazy(() => import('./pages/Club'))
const Journal = lazy(() => import('./pages/Journal'))
const Events = lazy(() => import('./pages/Events'))
const EventDetail = lazy(() => import('./pages/EventDetail'))
const Profile = lazy(() => import('./pages/Profile'))
const Explore = lazy(() => import('./pages/Explore'))
const Library = lazy(() => import('./pages/Library'))
const Collections = lazy(() => import('./pages/Collections'))
const CollectionDetail = lazy(() => import('./pages/CollectionDetail'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Search = lazy(() => import('./pages/Search'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Settings = lazy(() => import('./pages/Settings'))
const Title = lazy(() => import('./pages/Title'))
const Member = lazy(() => import('./pages/Member'))
const SavedDiscussions = lazy(() => import('./pages/SavedDiscussions'))
import { ToastProvider } from './context/ToastContext'
import { UserDataProvider } from './context/UserDataContext'
import { DialogsProvider } from './context/DialogsContext'
import { PlaceProvider } from './context/PlaceContext'

/**
 * Route table. To add a feature page in a later phase: create it in /pages
 * and add one <Route> here (plus a link in data/navigation.js).
 *
 * Provider order matters: toasts → user data (profile/library/collections) → library dialogs.
 * When real auth arrives, wrap these in an <AuthProvider> and gate the user-data routes.
 */
export default function App() {
  return (
    <ToastProvider>
      <UserDataProvider>
        <DialogsProvider>
          <PlaceProvider>
          <BrowserRouter>
            <Suspense fallback={<div className="page-container py-24 text-center text-sm text-cocoa-soft" role="status">Loading…</div>}>
            <Routes>
              <Route element={<MainLayout />}>
                <Route index element={<Home />} />
                <Route path="discover" element={<Discover />} />
                <Route path="country/:slug" element={<Explore mode="country" />} />
                <Route path="language/:slug" element={<Explore mode="language" />} />
                <Route path="community" element={<Community />} />
                <Route path="community/saved" element={<SavedDiscussions />} />
                <Route path="community/:id" element={<Club />} />
                <Route path="journal" element={<Journal />} />
                <Route path="events" element={<Events />} />
                <Route path="events/:id" element={<EventDetail />} />
                <Route path="profile" element={<Profile />} />
                <Route path="u/:username" element={<Member />} />
                <Route path="title/:id" element={<Title />} />
                <Route path="search" element={<Search />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="settings" element={<Navigate to="/settings/account" replace />} />
                <Route path="settings/:section" element={<Settings />} />
                <Route path="library" element={<Library />} />
                <Route path="collections" element={<Collections />} />
                <Route path="collections/:id" element={<CollectionDetail />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
            </Suspense>
          </BrowserRouter>
          </PlaceProvider>
        </DialogsProvider>
      </UserDataProvider>
    </ToastProvider>
  )
}
