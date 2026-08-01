import { useState } from 'react'
import emailjs from 'emailjs-com'
import './ContactForm.css'

function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  })
  const [status, setStatus] = useState('')

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    setStatus('enviando')

    emailjs.send(
      import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      {
        name: formData.name,
        email: formData.email,
        message: formData.message,
      },
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    )
    .then(() => {
      setStatus('enviado')
      setFormData({ name: '', email: '', message: '' })
    })
    .catch(() => {
      setStatus('error')
    })
  }

  return (
    <div className="mf-contact">
      <h2>Contáctanos</h2>

      <form className="mf-contact-form" onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Tu nombre"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <input
          name="email"
          type="email"
          placeholder="Tu correo"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <textarea
          name="message"
          placeholder="Tu mensaje"
          value={formData.message}
          onChange={handleChange}
          rows={4}
          required
        />
        <button type="submit" disabled={status === 'enviando'}>
          {status === 'enviando' ? 'Enviando...' : 'Enviar mensaje'}
        </button>

        {status === 'enviando' && <p className="mf-contact-status-enviando">Enviando...</p>}
        {status === 'enviado' && <p className="mf-contact-status-enviado">Mensaje enviado correctamente</p>}
        {status === 'error' && <p className="mf-contact-status-error">Algo salió mal, intenta de nuevo</p>}
      </form>
    </div>
  )
}

export default ContactForm