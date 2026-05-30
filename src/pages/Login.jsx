import { useState } from 'react'
import supabase from '../lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    setLoading(true)
    setError('')

    const { error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })

    if (error) setError(error.message)
    setLoading(false)
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Project Manager</h2>
        <p style={styles.subtitle}>{isSignUp ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}</p>

        <input
          style={styles.input}
          type="email"
          placeholder="البريد الإلكتروني"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input
          style={styles.input}
          type="password"
          placeholder="كلمة المرور"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.btn} onClick={handleSubmit} disabled={loading}>
          {loading ? 'جاري...' : isSignUp ? 'إنشاء حساب' : 'دخول'}
        </button>

        <p style={styles.toggle}>
          {isSignUp ? 'عندك حساب؟ ' : 'مفيش حساب؟ '}
          <span style={styles.link} onClick={() => setIsSignUp(!isSignUp)}>
            {isSignUp ? 'سجل دخول' : 'إنشاء حساب'}
          </span>
        </p>
      </div>
    </div>
  )
}

const styles = {
  container: { display:'flex', justifyContent:'center', alignItems:'center', height:'100vh', background:'#f0f2f5' },
  card: { background:'white', padding:'40px', borderRadius:'12px', width:'360px', boxShadow:'0 4px 20px rgba(0,0,0,0.1)', textAlign:'center' },
  title: { margin:'0 0 8px', fontSize:'24px', color:'#1a1a2e' },
  subtitle: { margin:'0 0 24px', color:'#666' },
  input: { width:'100%', padding:'12px', margin:'8px 0', borderRadius:'8px', border:'1px solid #ddd', fontSize:'14px', boxSizing:'border-box' },
  btn: { width:'100%', padding:'12px', margin:'16px 0 0', background:'#4f46e5', color:'white', border:'none', borderRadius:'8px', fontSize:'16px', cursor:'pointer' },
  error: { color:'red', fontSize:'13px' },
  toggle: { margin:'16px 0 0', color:'#666', fontSize:'14px' },
  link: { color:'#4f46e5', cursor:'pointer', fontWeight:'bold' }
}