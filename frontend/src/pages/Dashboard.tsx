import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { planetAPI } from '../api';

interface Planet {
  _id: string;
  name: string;
  description: string;
  creator: { _id: string; username: string };
  members: Array<{ _id: string; username: string }>;
  answerers: Array<{ _id: string; username: string }>;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'joined' | 'created'>('joined');
  const [planets, setPlanets] = useState<Planet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [joinedPlanetIds, setJoinedPlanetIds] = useState<Set<string>>(new Set());

  // 从 location state 恢复 tab 状态
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  const fetchJoinedPlanetIds = async () => {
    try {
      const response = await planetAPI.getJoined();
      const ids = new Set<string>(response.data.map((p: Planet) => p._id));
      setJoinedPlanetIds(ids);
    } catch (err) {
      console.error('Failed to fetch joined planets:', err);
    }
  };

  useEffect(() => {
    fetchPlanets();
    fetchJoinedPlanetIds();
  }, [activeTab]);

  const fetchPlanets = async () => {
    try {
      setLoading(true);
      const response = activeTab === 'created' 
        ? await planetAPI.getCreated() 
        : await planetAPI.getJoined();
      setPlanets(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || '加载失败');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinPlanet = async (id: string) => {
    try {
      await planetAPI.join(id);
      setJoinedPlanetIds(prev => new Set(prev).add(id));
      fetchPlanets();
    } catch (err: any) {
      setError(err.response?.data?.message || '加入星球失败');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeletePlanet = async (id: string) => {
    try {
      await planetAPI.delete(id);
      fetchPlanets();
      fetchJoinedPlanetIds();
    } catch (err: any) {
      setError(err.response?.data?.message || '删除星球失败');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleLeavePlanet = async (id: string) => {
    try {
      await planetAPI.leave(id);
      setJoinedPlanetIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
      fetchPlanets();
    } catch (err: any) {
      setError(err.response?.data?.message || '退出星球失败');
      setTimeout(() => setError(''), 3000);
    }
  };

  const isJoined = (planetId: string) => {
    return joinedPlanetIds.has(planetId);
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
          <div className="header-logo">
            <span className="header-logo-icon">🌍</span>
            <span style={{ display: window.innerWidth > 640 ? 'block' : 'none' }}>星球问答</span>
          </div>
          <div className="header-actions">
            <div className="user-menu">
              <div className="user-avatar">{user?.username?.charAt(0).toUpperCase()}</div>
              <span className="user-name">{user?.username}</span>
            </div>
            <button onClick={logout} className="btn btn-ghost btn-sm">
              退出
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="tab-content">
          <div style={{ flex: 1 }}>
            <div className="tabs">
              <button 
                className={`tab ${activeTab === 'joined' ? 'active' : ''}`}
                onClick={() => setActiveTab('joined')}
              >
                我的星球
              </button>
              <button 
                className={`tab ${activeTab === 'created' ? 'active' : ''}`}
                onClick={() => setActiveTab('created')}
              >
                创建的星球
              </button>
            </div>

            {activeTab === 'joined' && !loading && (
              <div className="welcome-banner">
                <h3>欢迎来到星球问答</h3>
                <p>连接知识，点亮星球 · 加入星球，向解答人提问，获取知识</p>
                <div className="banner-actions">
                  <button 
                    onClick={() => navigate('/discover-planets')}
                    className="btn btn-primary"
                  >
                    去发现星球
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'created' && !loading && (
              <div className="welcome-banner">
                <h3>创建星球，开始分享知识</h3>
                <p>每个问题，都值得被认真回答 · 创建你的星球，邀请朋友加入，一起交流学习</p>
                <div className="banner-actions">
                  <button 
                    onClick={() => navigate('/create-planet', { state: { activeTab } })}
                    className="btn btn-primary"
                  >
                    去创建星球
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div className="loading-spinner"></div>
            ) : planets.length === 0 ? (
              <div className="card empty-state">
                <span className="empty-state-icon">🌟</span>
                <div className="empty-state-text">
                  {activeTab === 'joined' ? '还没有加入任何星球' : '还没有创建任何星球'}
                </div>
                <div className="empty-state-subtext">
                  {activeTab === 'joined' 
                    ? '点击上方按钮去发现星球' 
                    : '点击上方按钮去创建星球'}
                </div>
              </div>
            ) : (
              <div className="planet-grid">
                {planets.map((planet) => {
                  const joined = isJoined(planet._id);
                  return (
                    <div key={planet._id} className={`planet-card ${joined ? 'joined' : ''}`}>
                      <div className="planet-card-header">
                        <h3>{planet.name}</h3>
                        <p>{planet.description}</p>
                      </div>
                      <div className="planet-meta">
                        <div className="planet-meta-item">
                          <span className="planet-meta-value">{planet.creator?.username || '未知'}</span>
                        </div>
                        <div className="planet-meta-item">
                          <span className="planet-meta-value">{planet.members?.length || 0}</span>
                        </div>
                        <div className="planet-meta-item">
                          <span className="planet-meta-value">{planet.answerers?.length || 0}</span>
                        </div>
                      </div>
                      <div className="planet-actions">
                        {activeTab === 'created' ? (
                          <>
                            <button 
                              onClick={() => navigate(`/planet/${planet._id}`)}
                              className="btn btn-primary btn-sm"
                            >
                              进入星球
                            </button>
                            <button 
                              onClick={() => navigate(`/edit-planet/${planet._id}`, { state: { activeTab } })}
                              className="btn btn-secondary btn-sm"
                            >
                              编辑
                            </button>
                            <button 
                              onClick={() => handleDeletePlanet(planet._id)}
                              className="btn btn-secondary btn-sm"
                            >
                              删除
                            </button>
                          </>
                        ) : (
                          <>
                            <button 
                              onClick={() => navigate(`/planet/${planet._id}`)}
                              className="btn btn-primary btn-sm"
                            >
                              进入星球
                            </button>
                            <button 
                              onClick={() => handleLeavePlanet(planet._id)}
                              className="btn btn-secondary btn-sm"
                            >
                              退出星球
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
