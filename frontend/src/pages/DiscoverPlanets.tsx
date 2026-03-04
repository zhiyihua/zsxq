import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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

const DiscoverPlanets: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [planets, setPlanets] = useState<Planet[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinedPlanetIds, setJoinedPlanetIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [allPlanetsRes, joinedPlanetsRes] = await Promise.all([
        planetAPI.getAll(),
        planetAPI.getJoined()
      ]);
      setPlanets(allPlanetsRes.data);
      const joinedIds = new Set<string>(joinedPlanetsRes.data.map((p: Planet) => p._id));
      setJoinedPlanetIds(joinedIds);
    } catch (err: any) {
      setError(err.response?.data?.message || '加载星球失败');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinPlanet = async (id: string) => {
    try {
      await planetAPI.join(id);
      setJoinedPlanetIds(prev => new Set(prev).add(id));
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || '加入星球失败');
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
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || '退出星球失败');
      setTimeout(() => setError(''), 3000);
    }
  };

  const isJoined = (planetId: string) => {
    return joinedPlanetIds.has(planetId);
  };

  const isCreator = (planet: Planet) => {
    return user?._id === planet.creator._id;
  };

  const handleDeletePlanet = async (id: string) => {
    try {
      await planetAPI.delete(id);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || '删除星球失败');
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
          <h1>发现星球</h1>
          <div style={{ width: 72 }}></div>
        </div>
      </div>

      <div className="container">
        <div className="page-intro">
          <div className="page-intro-icon">🔭</div>
          <h2>探索星球</h2>
          <p>在这里，找到你的答案 · 加入星球，向解答人提问，获取知识</p>
        </div>

        {loading ? (
          <div className="loading-spinner"></div>
        ) : planets.length === 0 ? (
          <div className="card empty-state">
            <span className="empty-state-icon">🌍</span>
            <div className="empty-state-text">还没有任何星球</div>
            <div className="empty-state-subtext">成为第一个创建星球的人吧！</div>
          </div>
        ) : (
          <div className="planet-grid">
            {planets.map((planet) => {
              const joined = isJoined(planet._id);
              const creator = isCreator(planet);
              return (
                <div key={planet._id} className={`planet-card ${joined ? 'joined' : ''}`}>
                  <div className="planet-card-header">
                    <h3>{planet.name}</h3>
                    <p>{planet.description}</p>
                  </div>
                  <div className="planet-meta">
                    <div className="planet-meta-item">
                      <span className="planet-meta-value">{planet.creator.username}</span>
                    </div>
                    <div className="planet-meta-item">
                      <span className="planet-meta-value">{planet.members.length}</span>
                    </div>
                    <div className="planet-meta-item">
                      <span className="planet-meta-value">{planet.answerers.length}</span>
                    </div>
                  </div>
                  <div className="planet-actions">
                    {creator ? (
                      <>
                        <button 
                          onClick={() => navigate(`/planet/${planet._id}`)}
                          className="btn btn-primary btn-sm"
                        >
                          进入星球
                        </button>
                        <button 
                          onClick={() => navigate(`/edit-planet/${planet._id}`)}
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
                    ) : joined ? (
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
                    ) : (
                      <button 
                        onClick={() => handleJoinPlanet(planet._id)}
                        className="btn btn-primary btn-sm btn-block"
                      >
                        加入星球
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscoverPlanets;
