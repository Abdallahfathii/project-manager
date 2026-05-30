import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import supabase from '../lib/supabase'

export default function Dashboard() {
  const [projects, setProjects] = useState([])
  const [newProject, setNewProject] = useState({ name: '', description: '' })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const fetchProjects = async () => {
    const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false })
    setProjects(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchProjects() }, [])

  

  const addProject = async () => {
    if (!newProject.name.trim()) return
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('projects').insert({ ...newProject, user_id: user.id })
    setNewProject({ name: '', description: '' })
    fetchProjects()
  }

  const deleteProject = async (id) => {
    await supabase.from('projects').delete().eq('id', id)
    fetchProjects()
  }

  const logout = () => supabase.auth.signOut()

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🗂️ مشاريعي</h1>
        <button style={styles.logoutBtn} onClick={logout}>خروج</button>
      </div>

      <div style={styles.form}>
        <input
          style={styles.input}
          placeholder="اسم المشروع"
          value={newProject.name}
          onChange={e => setNewProject({ ...newProject, name: e.target.value })}
        />
        <input
          style={styles.input}
          placeholder="وصف المشروع (اختياري)"
          value={newProject.description}
          onChange={e => setNewProject({ ...newProject, description: e.target.value })}
        />
        <button style={styles.addBtn} onClick={addProject}>+ إضافة مشروع</button>
      </div>

      {loading ? <p>جاري التحميل...</p> : (
        <div style={styles.grid}>
          {projects.map(p => (
            <div key={p.id} style={styles.card}>
              <h3 style={styles.projectName}>{p.name}</h3>
              <p style={styles.desc}>{p.description || 'لا يوجد وصف'}</p>
              <div style={styles.actions}>
                <button style={styles.viewBtn} onClick={() => navigate(`/project/${p.id}`)}>فتح</button>
                <button style={styles.deleteBtn} onClick={() => deleteProject(p.id)}>حذف</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  container: { maxWidth:'900px', margin:'0 auto', padding:'32px 16px', fontFamily:'Arial' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'32px' },
  title: { margin:0, fontSize:'28px' },
  logoutBtn: { padding:'8px 16px', background:'#ef4444', color:'white', border:'none', borderRadius:'8px', cursor:'pointer' },
  form: { background:'white', padding:'24px', borderRadius:'12px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)', marginBottom:'32px' },
  input: { width:'100%', padding:'10px', margin:'6px 0', borderRadius:'8px', border:'1px solid #ddd', fontSize:'14px', boxSizing:'border-box' },
  addBtn: { width:'100%', padding:'12px', marginTop:'8px', background:'#4f46e5', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontSize:'15px' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:'16px' },
  card: { background:'white', padding:'20px', borderRadius:'12px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)' },
  projectName: { margin:'0 0 8px', fontSize:'18px' },
  desc: { color:'#666', fontSize:'14px', margin:'0 0 16px' },
  actions: { display:'flex', gap:'8px' },
  viewBtn: { flex:1, padding:'8px', background:'#4f46e5', color:'white', border:'none', borderRadius:'8px', cursor:'pointer' },
  deleteBtn: { flex:1, padding:'8px', background:'#fee2e2', color:'#ef4444', border:'none', borderRadius:'8px', cursor:'pointer' }
}