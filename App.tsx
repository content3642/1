
import React, { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import MemberInput from './components/MemberInput';
import RoleInput from './components/RoleInput';
import { Member, Role, Assignment } from './types';

const App: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isAssigning, setIsAssigning] = useState(false);

  const addMember = (name: string) => {
    setMembers(prev => [...prev, { id: uuidv4(), name }]);
  };

  const removeMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const addRole = (name: string, description?: string) => {
    setRoles(prev => [...prev, { id: uuidv4(), name, description }]);
  };

  const removeRole = (id: string) => {
    setRoles(prev => prev.filter(r => r.id !== id));
  };

  const bulkAddRoles = (newRoles: { name: string, description: string }[]) => {
    const rolesToAdd = newRoles.map(r => ({ ...r, id: uuidv4() }));
    setRoles(prev => [...prev, ...rolesToAdd]);
  };

  const handleAssign = useCallback(() => {
    if (members.length === 0 || roles.length === 0) {
      alert("명단과 역할을 먼저 입력해주세요.");
      return;
    }

    setIsAssigning(true);
    setAssignments([]);

    // Shuffling Logic
    setTimeout(() => {
      const shuffledMembers = [...members].sort(() => Math.random() - 0.5);
      const shuffledRoles = [...roles].sort(() => Math.random() - 0.5);
      
      const newAssignments: Assignment[] = [];
      const count = Math.min(shuffledMembers.length, shuffledRoles.length);

      for (let i = 0; i < count; i++) {
        newAssignments.push({
          memberId: shuffledMembers[i].id,
          roleId: shuffledRoles[i].id,
        });
      }

      setAssignments(newAssignments);
      setIsAssigning(false);
    }, 800);
  }, [members, roles]);

  const clearMembers = () => setMembers([]);
  const clearRoles = () => setRoles([]);
  const clearResults = () => setAssignments([]);

  const copyResultsToClipboard = () => {
    if (assignments.length === 0) return;
    const text = assignments.map(a => {
      const m = members.find(mem => mem.id === a.memberId);
      const r = roles.find(rol => rol.id === a.roleId);
      return `${m?.name}: ${r?.name}`;
    }).join('\n');
    
    navigator.clipboard.writeText(text).then(() => {
      alert("배정 결과가 클립보드에 복사되었습니다.");
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <header className="max-w-6xl w-full mb-8 text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight flex items-center justify-center md:justify-start gap-3">
          <span className="bg-gradient-to-br from-indigo-600 to-indigo-400 text-white p-2 rounded-xl shadow-lg shadow-indigo-200">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </span>
          RoleMaster
        </h1>
        <p className="text-slate-500 mt-2 font-medium">1인 1역할을 빠르고 공정하게 배정하세요.</p>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Step 1 & 2 Inputs */}
        <div className="lg:col-span-1 space-y-6 flex flex-col h-full">
          <div className="flex-1">
            <MemberInput 
              members={members} 
              onAddMember={addMember} 
              onRemoveMember={removeMember}
              onClear={clearMembers}
            />
          </div>
          <div className="flex-1">
            <RoleInput 
              roles={roles} 
              onAddRole={addRole} 
              onRemoveRole={removeRole}
              onClear={clearRoles}
              onBulkAdd={bulkAddRoles}
            />
          </div>
        </div>

        {/* Step 3 Assignment Result */}
        <div className="lg:col-span-2 flex flex-col h-full">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="bg-orange-100 text-orange-600 w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span>
                배정 결과
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={copyResultsToClipboard}
                  disabled={assignments.length === 0}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50"
                >
                  텍스트로 복사
                </button>
                <button
                  onClick={clearResults}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors"
                >
                  결과 초기화
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto min-h-[400px] border border-dashed border-slate-200 rounded-xl relative">
              {isAssigning ? (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] flex flex-col items-center justify-center z-10">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="text-indigo-600 font-bold animate-pulse text-lg">역할을 무작위로 섞는 중...</p>
                </div>
              ) : null}

              {assignments.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-10">
                  <div className="bg-slate-50 p-6 rounded-full mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <h3 className="text-slate-800 font-bold text-lg">아직 배정되지 않았습니다</h3>
                  <p className="text-slate-400 text-sm mt-1 max-w-[240px]">좌측에서 명단과 역할을 입력한 후 '무작위 배정하기' 버튼을 눌러주세요.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4">
                  {assignments.map((assignment, idx) => {
                    const member = members.find(m => m.id === assignment.memberId);
                    const role = roles.find(r => r.id === assignment.roleId);
                    return (
                      <div 
                        key={`${assignment.memberId}-${assignment.roleId}`} 
                        className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-indigo-200 transition-all hover:shadow-md animate-in fade-in slide-in-from-right-2"
                        style={{ animationDelay: `${idx * 50}ms` }}
                      >
                        <div className="flex-1">
                          <span className="text-xs text-slate-400 block mb-1">성함 / 이름</span>
                          <span className="text-slate-800 font-bold text-lg">{member?.name || 'Unknown'}</span>
                        </div>
                        <div className="px-3">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                          </svg>
                        </div>
                        <div className="flex-1 text-right">
                          <span className="text-xs text-slate-400 block mb-1">배정된 역할</span>
                          <span className="text-indigo-600 font-bold text-lg">{role?.name || 'Unknown'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            <div className="mt-6 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="text-sm text-slate-500">
                {members.length > roles.length && (
                  <span className="text-amber-600 flex items-center gap-1 font-medium">
                    ⚠️ 인원({members.length})이 역할({roles.length})보다 많아 일부 인원은 역할이 배정되지 않습니다.
                  </span>
                )}
                {roles.length > members.length && (
                  <span className="text-amber-600 flex items-center gap-1 font-medium">
                    ⚠️ 역할({roles.length})이 인원({members.length})보다 많아 일부 역할이 남습니다.
                  </span>
                )}
              </div>
              <button
                onClick={handleAssign}
                disabled={isAssigning || members.length === 0 || roles.length === 0}
                className="w-full md:w-auto bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all disabled:bg-slate-300 disabled:shadow-none"
              >
                무작위 배정하기
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 text-slate-400 text-sm pb-8">
        &copy; 2024 RoleMaster. Powered by Gemini Pro.
      </footer>
    </div>
  );
};

export default App;
