import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import supabase from '../lib/supabase'

const STATUS = { todo: '📋 Todo', in_progress: '⚡ In Progress', done: '✅ Done' }
const STATUS_COLORS = { todo: '#f3f4f6', in_progress: '#fef3c7', done: '#d1fae5' }

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')

  useEffect(() => {
    fetchProject()
    fetchTasks()
  }, [])

  const fetchProject = async () => {
    const { data } = await supabase.from('projects').select('*').eq('id', id).single()
    setProject(data)
  }

  const fetchTasks = async () => {
    const { data } = await supabase.from('tasks').select('*').eq('project_id', id).order('created_at')
    setTasks(data || [])
  }

  const addTask = async () => {
    if (!newTask.trim()) return
    await supabase.from('tasks').insert({ title: newTask, project_id: id })
    setNewTask('')
    fetchTasks()
  }

  const updateStatus = async (taskId, status) => {
    await supabase.from('tasks').update({ status }).eq('id', taskId)
    fetchTasks()
  }

  const deleteTask = async (taskId) => {
    await supabase.from('tasks').delete().eq('id', taskId)
    fetchTasks()
  }

  return (
    <div style={styles.container}>
      <button style={styles.back} onClick={() => navigate('/')}>← رجوع</button>
      <h1 style={styles.title}>{project?.name}</h1>
      <p style={styles.desc}>{project?.description}</p>

      <div style={styles.form}>
        <input
          style={styles.input}
          placeholder="اسم التاسك الجديد"
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
        />
        <button style={styles.addBtn} onClick={addTask}>+ إضافة تاسك</button>
      </div>

      <div style={styles.taskList}>
        {tasks.map(task => (
          <div key={task.id} style={{ ...styles.taskCard, background: STATUS_COLORS[task.status] }}>
            <span style={styles.taskTitle}>{task.title}</span>
            <div style={styles.taskActions}>
              <select
                style={styles.select}
                value={task.status}
                onChange={e => updateStatus(task.id, e.target.value)}
              >
                <option value="todo">Todo</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
              <button style={styles.deleteBtn} onClick={() => deleteTask(task.id)}>🗑️</button>
            </div>
          </div>
        ))}
        {tasks.length === 0 && <p style={{color:'#999', textAlign:'center'}}>لا توجد تاسكات بعد</p>}
      </div>
    </div>
  )
}

const styles = {
  container: { maxWidth:'700px', margin:'0 auto', padding:'32px 16px', fontFamily:'Arial' },
  back: { background:'none', border:'none', cursor:'pointer', fontSize:'16px', color:'#4f46e5', marginBottom:'16px' },
  title: { margin:'0 0 8px', fontSize:'28px' },
  desc: { color:'#666', marginBottom:'24px' },
  form: { display:'flex', gap:'8px', marginBottom:'24px' },
  input: { flex:1, padding:'10px', borderRadius:'8px', border:'1px solid #ddd', fontSize:'14px' },
  addBtn: { padding:'10px 20px', background:'#4f46e5', color:'white', border:'none', borderRadius:'8px', cursor:'pointer' },
  taskList: { display:'flex', flexDirection:'column', gap:'10px' },
  taskCard: { display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 16px', borderRadius:'10px' },
  taskTitle: { fontSize:'15px', fontWeight:'500' },
  taskActions: { display:'flex', gap:'8px', alignItems:'center' },
  select: { padding:'6px', borderRadius:'6px', border:'1px solid #ddd', fontSize:'13px', cursor:'pointer' },
  deleteBtn: { background:'none', border:'none', cursor:'pointer', fontSize:'16px' }
}