import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { planetAPI } from '../api';

interface Planet {
  _id: string;
  name: string;
  description: string;
  creator: { _id: string; username: string };
  members: Array<{ _id: string; username: string }>;
  answerers: Array<{ _id: string; username: string }>;
}

const EditPlanet: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlanetData();
  }, [id]);

  const fetchPlanetData = async () => {
    try {
      setLoading(true);
      const response = await planetAPI.getById(id!);
      setName(response.data.name);
      setDescription(response.data.description);
    } catch (err: any) {
      setError(err.response?.data?.message || '加载星球数据失败');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await planetAPI.update(id!, name, description);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || '更新星球失败');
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
          <h1 style={{ fontSize: '1rem' }}>编辑星球</h1>
          <div style={{ width: 40 }}></div>
        </div>
      </div>

      <div className="container">
        {loading ? (
          <div className="loading-spinner"></div>
        ) : (
          <div className="card" style={{ maxWidth: 600, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <span style={{ fontSize: 48 }}>🌍</span>
              <h2 style={{ marginTop: 16, marginBottom: 8, fontSize: '22px', fontWeight: 600 }}>编辑星球信息</h2>
              <p className="text-muted">修改星球的名称和描述</p>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>星球名称</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="请输入星球名称"
                  required
                />
              </div>
              <div className="form-group">
                <label>星球描述</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="请输入星球描述..."
                  rows={5}
                  required
                />
              </div>
              <div className="action-buttons">
                <button type="submit" className="btn btn-primary">
                  保存修改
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
        )}
      </div>
    </div>
  );
};

export default EditPlanet;
