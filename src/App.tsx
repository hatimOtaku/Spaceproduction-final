import Clone from './pages/Clone'
import { LangProvider } from './i18n'

export default function App() {
  return (
    <LangProvider>
      <Clone />
    </LangProvider>
  )
}
