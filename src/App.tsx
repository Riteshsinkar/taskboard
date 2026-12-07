import { Link, Route, Routes } from 'react-router-dom'
import BoardsPage from './pages/BoardsPage'
import BoardPage from './pages/BoardPage'

export default function App() {
  return (
    <>
      <header className="app-header">
        <Link to="/" className="brand">Taskboard</Link>
      </header>
      <Routes>
        <Route path="/" element={<BoardsPage />} />
        <Route path="/boards/:boardId" element={<BoardPage />} />
        <Route path="*" element={<BoardsPage />} />
      </Routes>
    </>
  )
}
