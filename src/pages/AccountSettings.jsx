import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeading from '../components/PageHeading'
import ProfileAvatar from '../components/ProfileAvatar'
import WalletCard from '../components/WalletCard'
import { useAuth } from '../context/useAuth'
import { changePassword, resizeAvatar } from '../lib/auth'

const emptyPasswords = { currentPassword: '', newPassword: '', repeatPassword: '' }

function PhotoForm({ user, updateProfile }) {
  const fileInput = useRef(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const savePhoto = async (avatar, message) => {
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await updateProfile({ avatar })
      setSuccess(message)
    } catch (err) {
      setError(err.message || 'Could not update your photo.')
    } finally {
      setSaving(false)
    }
  }

  const onFileChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const avatar = await resizeAvatar(file)
      await savePhoto(avatar, 'Profile photo updated.')
    } catch (err) {
      setError(err.message || 'Could not read that image.')
    }
  }

  return (
    <section className="content-card">
      <h2>Profile Photo</h2>
      <div className="settings-photo">
        <ProfileAvatar user={user} className="profile-avatar settings-avatar" />
        <div className="settings-photo-actions">
          <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onFileChange} />
          <button type="button" className="primary-btn" disabled={saving} onClick={() => fileInput.current?.click()}>
            {saving ? 'Saving...' : 'Upload Photo'}
          </button>
          {user?.avatar && (
            <button type="button" className="secondary-btn" disabled={saving} onClick={() => savePhoto('', 'Profile photo removed.')}>
              Remove
            </button>
          )}
        </div>
      </div>
      <p className="settings-meta">PNG, JPEG or WebP. The photo is cropped to a square.</p>
      {success && <p className="form-message success" aria-live="polite">{success}</p>}
      {error && <p className="form-message error" role="alert">{error}</p>}
    </section>
  )
}

function ProfileForm({ user, updateProfile }) {
  const fileInput = useRef(null)
  const [form, setForm] = useState({
    name: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    role: user?.role || 'Tenant',
  })
  const [savingPhoto, setSavingPhoto] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const onChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }))
  }

  const savePhoto = async (avatar, message) => {
    setError('')
    setSuccess('')
    setSavingPhoto(true)
    try {
      await updateProfile({ avatar })
      setSuccess(message)
    } catch (err) {
      setError(err.message || 'Could not update your photo.')
    } finally {
      setSavingPhoto(false)
    }
  }

  const onFileChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const avatar = await resizeAvatar(file)
      await savePhoto(avatar, 'Profile photo updated.')
    } catch (err) {
      setError(err.message || 'Could not read that image.')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
      })
      setSuccess('Profile updated.')
    } catch (err) {
      setError(err.message || 'Could not update your profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="content-card">
      <h2>Profile</h2>

      <div className="settings-photo">
        <ProfileAvatar user={user} className="profile-avatar settings-avatar" />
        <div className="settings-photo-actions">
          <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onFileChange} />
          <button type="button" className="primary-btn" disabled={savingPhoto} onClick={() => fileInput.current?.click()}>
            {savingPhoto ? 'Saving...' : 'Upload Photo'}
          </button>
          {user?.avatar && (
            <button type="button" className="secondary-btn" disabled={savingPhoto} onClick={() => savePhoto('', 'Profile photo removed.')}>
              Remove
            </button>
          )}
        </div>
      </div>
      <p className="settings-meta">PNG, JPEG or WebP. The photo is cropped to a square.</p>

      <form className="stacked-form" onSubmit={handleSubmit}>
        <label htmlFor="settings-name">Username</label>
        <input id="settings-name" name="name" required minLength={3} autoComplete="username" value={form.name} onChange={onChange} />
        <label htmlFor="settings-email">Email Address</label>
        <input id="settings-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={onChange} />
        <label htmlFor="settings-phone">Phone Number</label>
        <input id="settings-phone" name="phone" type="tel" autoComplete="tel" placeholder="eg: 012-3456789" value={form.phone} onChange={onChange} />
        <label htmlFor="settings-role">Account Role</label>
        <select id="settings-role" name="role" value={form.role} onChange={onChange}>
          <option>Tenant</option>
          <option>Landlord</option>
          <option>Property Manager</option>
          {user?.role === 'Admin' && <option>Admin</option>}
        </select>
        <p className="settings-meta">Membership tier: {user?.tier || 'Bronze'}</p>
        <button type="submit" className="primary-btn" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        {success && <p className="form-message success" aria-live="polite">{success}</p>}
        {error && <p className="form-message error" role="alert">{error}</p>}
      </form>
    </section>
  )
}

function PasswordForm() {
  const [form, setForm] = useState(emptyPasswords)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const onChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await changePassword(form)
      setForm(emptyPasswords)
      setSuccess('Password changed.')
    } catch (err) {
      setError(err.message || 'Could not change your password.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="content-card">
      <h2>Change Password</h2>
      <form className="stacked-form" onSubmit={handleSubmit}>
        <label htmlFor="settings-current-password">Current Password</label>
        <input id="settings-current-password" name="currentPassword" type="password" required autoComplete="current-password" value={form.currentPassword} onChange={onChange} />
        <label htmlFor="settings-new-password">New Password</label>
        <input id="settings-new-password" name="newPassword" type="password" required minLength={8} autoComplete="new-password" value={form.newPassword} onChange={onChange} />
        <label htmlFor="settings-repeat-password">Repeat New Password</label>
        <input id="settings-repeat-password" name="repeatPassword" type="password" required minLength={8} autoComplete="new-password" value={form.repeatPassword} onChange={onChange} />
        <button type="submit" className="primary-btn" disabled={saving}>{saving ? 'Updating...' : 'Update Password'}</button>
        {success && <p className="form-message success" aria-live="polite">{success}</p>}
        {error && <p className="form-message error" role="alert">{error}</p>}
      </form>
    </section>
  )
}

function DeleteAccountForm({ deleteAccount }) {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!window.confirm('Delete your account permanently? Your listings, posts, messages, ratings and payments will be removed. This cannot be undone.')) {
      return
    }
    setDeleting(true)
    try {
      await deleteAccount(password)
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err.message || 'Could not delete your account.')
      setDeleting(false)
    }
  }

  return (
    <section className="content-card danger-card">
      <h2>Delete Account</h2>
      <p className="settings-meta">This permanently removes your account and everything you have posted. It cannot be undone.</p>
      <form className="stacked-form" onSubmit={handleSubmit}>
        <label htmlFor="settings-delete-password">Confirm with your password</label>
        <input id="settings-delete-password" type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        <button type="submit" className="danger-btn" disabled={deleting}>{deleting ? 'Deleting...' : 'Delete My Account'}</button>
        {error && <p className="form-message error" role="alert">{error}</p>}
      </form>
    </section>
  )
}

export default function AccountSettings() {
  const { user, updateProfile, deleteAccount } = useAuth()
  const [openKey, setOpenKey] = useState(null)

  const items = [
    { key: 'profile', label: 'Profile', hint: 'Username, email, phone, role',
      content: <ProfileForm key={user?.id} user={user} updateProfile={updateProfile} /> },
    { key: 'password', label: 'Change Password', hint: 'Update your login password',
      content: <PasswordForm /> },
    { key: 'wallet', label: 'Wallet & Payments', hint: 'Balance and payment methods',
      content: <WalletCard userId={user?.id} /> },
    { key: 'delete', label: 'Delete Account', hint: 'Permanently remove your account', danger: true,
      content: <DeleteAccountForm deleteAccount={deleteAccount} /> },
  ]

  return (
    <div className="container wide">
      <PageHeading title="Account Settings" subtitle="Manage your profile, password and payments." />
      <ul className="settings-list">
        {items.map(({ key, label, hint, danger, content }) => {
          const isOpen = openKey === key
          return (
            <li key={key} className={`settings-item${danger ? ' danger' : ''}${isOpen ? ' open' : ''}`}>
              <button
                type="button"
                className="settings-row"
                aria-expanded={isOpen}
                aria-controls={`settings-panel-${key}`}
                onClick={() => setOpenKey(isOpen ? null : key)}
              >
                <span className="settings-row-text">
                  <strong>{label}</strong>
                  <small>{hint}</small>
                </span>
                <span className="settings-chevron" aria-hidden="true">›</span>
              </button>
              {isOpen && (
                <div id={`settings-panel-${key}`} className="settings-panel">
                  {content}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
