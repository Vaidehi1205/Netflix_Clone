import { memo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useProfileContext } from '@/contexts/ProfileContext';
import { AVATARS } from '@/types';
import styles from './ProfileSelector.module.css';

function ProfileSelectorComponent() {
  const { profiles, selectProfile, addProfile, loading } = useProfileContext();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [isKids, setIsKids] = useState(false);

  const handleSelect = (profile: (typeof profiles)[0]) => {
    selectProfile(profile);
    navigate('/');
  };

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await addProfile(newName.trim(), selectedAvatar, isKids);
    setAdding(false);
    setNewName('');
  };

  if (loading) {
    return (
      <div className={styles.container} role="status" aria-label="Loading profiles">
        <div className={styles.spinner} />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Who&apos;s watching?</h1>
      <div className={styles.grid} role="list">
        {profiles.map((profile) => (
          <motion.button
            key={profile.id}
            type="button"
            className={styles.profile}
            role="listitem"
            onClick={() => handleSelect(profile)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            aria-label={`Select profile ${profile.name}${profile.isKids ? ', Kids profile' : ''}`}
          >
            <img src={profile.avatar} alt="" />
            <span>{profile.name}</span>
            {profile.isKids && <small>Kids</small>}
          </motion.button>
        ))}

        {profiles.length < 5 && (
          <button
            type="button"
            className={`${styles.profile} ${styles.add}`}
            onClick={() => setAdding(true)}
            aria-label="Add profile"
          >
            <div className={styles.addIcon}>+</div>
            <span>Add Profile</span>
          </button>
        )}
      </div>

      {adding && (
        <div className={styles.modal} role="dialog" aria-label="Add new profile">
          <div className={styles.modalContent}>
            <h2>Add Profile</h2>
            <input
              type="text"
              placeholder="Profile name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              maxLength={50}
              aria-label="Profile name"
            />
            <div className={styles.avatars} role="radiogroup" aria-label="Choose avatar">
              {AVATARS.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  role="radio"
                  aria-checked={selectedAvatar === avatar}
                  className={selectedAvatar === avatar ? styles.avatarActive : ''}
                  onClick={() => setSelectedAvatar(avatar)}
                >
                  <img src={avatar} alt="" />
                </button>
              ))}
            </div>
            <label className={styles.kidsLabel}>
              <input
                type="checkbox"
                checked={isKids}
                onChange={(e) => setIsKids(e.target.checked)}
              />
              Kids profile
            </label>
            <div className={styles.modalActions}>
              <button type="button" onClick={() => setAdding(false)}>
                Cancel
              </button>
              <button type="button" className={styles.saveBtn} onClick={handleAdd}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(ProfileSelectorComponent);
