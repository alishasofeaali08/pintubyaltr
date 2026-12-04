export default function ProfileAvatar({ user, className = 'profile-avatar' }) {
  const name = user?.name || user?.username || 'U'
  if (user?.avatar) {
    return <img className={`${className} avatar-photo`} src={user.avatar} alt={`${name}'s profile photo`} />
  }
  return <div className={className}>{name.charAt(0).toUpperCase()}</div>
}
