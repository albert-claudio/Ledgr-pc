import { SupabaseAuthProvider } from "./providers/SupabaseAuthProvider"
import RoutesApp from "./routes"

export default function App() {
  return (
    <SupabaseAuthProvider>
      <div className="app">
        <RoutesApp/>
      </div>
    </SupabaseAuthProvider>
  )
}
