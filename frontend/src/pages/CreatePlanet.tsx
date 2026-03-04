import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { planetAPI } from '../api';

const CreatePlanet: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await planetAPI.create(name, description);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || '创建星球失败');
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div>
      {error && (
        <div className="toast-container">
          <div className="toast error">
            {error}
          </div>
        </div>
      )}

      <div className="header">
        <div className="header-content">
          <button onClick={() => navigate('/')} className="btn btn-ghost btn-sm">
            ← 返回
          </button>
          <h1 style={{ fontSize: '1rem' }}>创建星球</h1>
          <div style={{ width: 40 }}></div>
        </div>
      </div>

      <div className="container">
        <div className="card" style={{ maxWidth: 600, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <span style={{ fontSize: 48 }}>🚀</span>
            <h2 style={{ marginTop: 16, marginBottom: 8, fontSize: '22px', fontWeight: 600 }}>创建新星球</h2>
            <p className="text-muted">创建你的知识星球，邀请成员加入</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>星球名称</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="给你的星球起个名字"
                required
              />
            </div>
            <div className="form-group">
              <label>星球描述</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="描述一下你的星球是关于什么的..."
                rows={5}
                required
              />
            </div>
            <div className="action-buttons">
              <button type="submit" className="btn btn-primary">
                创建星球
              </button>
              <button 
                type="button" 
                onClick={() => navigate('/')}
                className="btn btn-secondary"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatePlanet;
