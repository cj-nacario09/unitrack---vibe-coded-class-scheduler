/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { format, addDays } from 'date-fns';
import { Bold, Italic, Underline, List as ListIcon, Type } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function App() {
  const [activeTab, setActiveTab] = useState('Schedule');
  const [notes, setNotes] = useState('• Ask Prof. Chen about the midterm format.\n• Group meeting at the library at 5 PM.\n• Buy new notebook.');
  const [richNotes, setRichNotes] = useState('<ul><li>Project proposal due next week.</li><li><b>Remember:</b> Discuss final grades with Dr. Fisher.</li></ul>');
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Finish HCI Prototype', due: '6PM', completed: false },
    { id: 2, text: 'Submit Lab Report #4', due: '', completed: false }
  ]);
  const [classes, setClasses] = useState([
    { id: 1, day: 'Monday', title: 'HUMAN-COMPUTER INTERACTION', startTime: '09:00 AM', endTime: '10:30 AM', prof: 'Prof. Sarah Miller', location: 'Sector_A, Room 302', tag: 'Design', tagColor: 'text-secondary bg-secondary/10 border-secondary/30' },
    { id: 2, day: 'Monday', title: 'INTRODUCTION TO PSYCHOLOGY', startTime: '01:00 PM', endTime: '02:30 PM', prof: 'Dr. Emily Carter', location: 'Main Hall, 101', tag: 'Elective', tagColor: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30' },
    { id: 3, day: 'Tuesday', title: 'WEB DEVELOPMENT', startTime: '10:00 AM', endTime: '11:30 AM', prof: 'Prof. Alex Mercer', location: 'Lab 2', tag: 'CS Core', tagColor: 'text-primary bg-primary/10 border-primary/30' },
    { id: 4, day: 'Wednesday', title: 'ALGORITHMS & DATA STRUC', startTime: '11:00 AM', endTime: '12:30 PM', prof: 'Prof. James Chen', location: 'Core_Eng, L4', tag: 'CS Core', tagColor: 'text-primary bg-primary/10 border-primary/30' },
    { id: 5, day: 'Thursday', title: 'DATABASE SYSTEMS', startTime: '09:00 AM', endTime: '10:30 AM', prof: 'Dr. Lynn Fisher', location: 'Sector_B, Room 105', tag: 'CS Core', tagColor: 'text-primary bg-primary/10 border-primary/30' },
    { id: 6, day: 'Friday', title: 'ADV_CALCULUS II', startTime: '02:00 PM', endTime: '03:30 PM', prof: 'Prof. Elena Rodriguez', location: 'Sci_Wing, 201', tag: 'Math', tagColor: 'text-amber-500 bg-amber-500/10 border-amber-500/30' },
    { id: 7, day: 'Saturday', title: 'OPEN SOURCE WORKSHOP', startTime: '10:00 AM', endTime: '01:00 PM', prof: 'Community Lead', location: 'Library MakerSpace', tag: 'Workshop', tagColor: 'text-sky-400 bg-sky-400/10 border-sky-400/30' },
  ]);
  
  const currentDayStr = format(new Date(), 'EEEE');
  
  const mainRef = useRef<HTMLElement>(null);
  const [isSynced, setIsSynced] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newClass, setNewClass] = useState({ title: '', day: 'Monday', startTime: '', endTime: '', prof: '', location: '', tag: '' });
  const [newTaskText, setNewTaskText] = useState('');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleExportPDF = async () => {
    if (!mainRef.current) return;
    try {
      const canvas = await html2canvas(mainRef.current, { backgroundColor: '#050505' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('neuro-tracker-schedule.pdf');
    } catch (err) {
      console.error('Failed to export PDF', err);
    }
  };

  const syncCalendar = () => {
    setIsSynced(true);
    alert("SYSTEM NOTIFICATION: Google Calendar integration simulated.");
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClass.title) return;
    setClasses([...classes, { 
      id: Date.now(), 
      ...newClass, 
      tagColor: 'text-primary bg-primary/10 border-primary/30' 
    }]);
    setIsModalOpen(false);
    setNewClass({ title: '', day: 'Monday', startTime: '', endTime: '', prof: '', location: '', tag: '' });
  };
  
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if(!newTaskText) return;
    setTasks([...tasks, { id: Date.now(), text: newTaskText, due: '', completed: false }]);
    setNewTaskText('');
  };

  return (
    <div className="flex w-full h-screen bg-bg text-text">
      
      {/* Sidebar Navigation */}
      <nav className="w-[220px] bg-card border-r border-border p-6 flex flex-col gap-8 z-10 h-screen shrink-0">
        <div className="flex items-center gap-2 font-extrabold text-xl text-primary">
           ✨ UniTrack
        </div>
        
        <ul className="list-none flex flex-col gap-2">
          {['Schedule', 'Task List', 'My Notes', 'Settings'].map(tab => (
            <li 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`p-3 rounded-xl text-sm cursor-pointer flex items-center gap-3 transition-colors ${
                activeTab === tab 
                  ? 'bg-primary text-bg font-semibold shadow-sm' 
                  : 'text-text-dim hover:text-text hover:bg-card-hover'
              }`}
            >
              <span>{tab}</span>
            </li>
          ))}
        </ul>
        
        <div className="mt-auto p-4 bg-primary/10 rounded-2xl border border-primary/20 panel-border">
          <p className="text-xs text-primary font-semibold mb-1">
            {isSynced ? 'Google Cal Synced' : 'Google Cal Offline'}
          </p>
          <p className="text-[10px] text-text-dim mb-3">
            {isSynced ? 'Last sync: Just now' : 'Not connected'}
          </p>
          <button 
            onClick={syncCalendar}
            className="w-full py-1.5 px-2 bg-transparent border border-primary text-primary text-[11px] font-medium rounded-lg hover:bg-primary hover:text-bg transition-colors"
          >
            {isSynced ? 'Sync Now' : 'Connect'}
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main ref={mainRef} className="flex-1 p-8 overflow-y-auto z-10 bg-bg h-screen relative">
        
        {activeTab === 'Schedule' && (
          <div className="grid grid-cols-[1fr_300px] grid-rows-[auto_1fr] gap-6">
            <header className="col-span-2 flex justify-between items-center">
              <div className="">
                <h1 className="text-2xl font-bold mb-1 text-text">Hi, Alex! 👋</h1>
                <p className="text-text-dim text-sm">
                   You have {classes.length} classes today and a quiz tomorrow.
                </p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={handleExportPDF}
                  className="py-2 px-4 rounded-xl text-sm font-semibold border border-border text-text hover:bg-card-hover transition-colors"
                >
                  Export PDF
                </button>
                <button onClick={() => setIsModalOpen(true)} className="py-2 px-4 rounded-xl text-sm font-semibold bg-primary text-bg hover:brightness-110 transition-all cursor-pointer shadow-sm">
                  + Add Class
                </button>
              </div>
            </header>

            {/* Schedule Section */}
            <div className="flex flex-col gap-6">
              {/* Today's Schedule Map */}
              <section className="bg-card rounded-3xl p-6 flex flex-col gap-4 panel-border shadow-sm">
                <div className="text-sm font-bold flex justify-between items-center border-b border-border pb-3">
                  <span className="text-primary tracking-wide uppercase font-semibold">Today's Schedule</span>
                  <span className="text-xs font-normal text-text-dim">{format(new Date(), 'EEEE, MMM dd yyyy')}</span>
                </div>
                
                <div className="flex flex-col gap-3">
                  {classes.filter(c => c.day === currentDayStr).length > 0 ? (
                    classes.filter(c => c.day === currentDayStr).map((cls) => (
                      <div key={cls.id} className="bg-bg border border-primary/30 p-4 rounded-2xl flex items-center gap-4 relative group hover:border-primary transition-colors">
                        <div className="text-xs text-text-dim min-w-[70px] border-r border-border pr-4">
                          {cls.startTime}<br/><span className="text-text-dim/80">{cls.endTime}</span>
                        </div>
                        <div className="flex-1 pr-24">
                          <h3 className="text-[15px] mb-1 font-semibold text-text leading-snug">{cls.title}</h3>
                          <p className="text-xs text-text-dim">{cls.prof} • {cls.location}</p>
                        </div>
                        <span className={`absolute right-4 top-4 text-[10px] font-semibold px-2 py-1 rounded-md border ${cls.tagColor}`}>
                          {cls.tag}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-text-dim italic py-3 text-center border border-dashed border-border rounded-xl">No classes scheduled for today. Enjoy your break! ✨</p>
                  )}
                </div>
              </section>

              {/* Weekly Scope */}
              <section className="bg-card rounded-3xl p-6 flex flex-col gap-6 panel-border opacity-95 hover:opacity-100 transition-opacity">
                <div className="text-sm font-bold flex justify-between items-center border-b border-border pb-3">
                  <span className="text-text">Weekly Schedule</span>
                  <span className="text-xs font-normal text-text-dim">Mon - Sat</span>
                </div>

                <div className="flex flex-col gap-8">
                  {daysOfWeek.map(day => {
                    const dayClasses = classes.filter(c => c.day === day);
                    if (dayClasses.length === 0) return null;

                    return (
                      <div key={day} className="flex flex-col gap-3">
                        <h3 className="text-text font-semibold text-sm border-b border-border/50 pb-2 flex items-center gap-2">
                          {day === currentDayStr && <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block"></span>}
                          {day}
                        </h3>
                        {dayClasses.map((cls) => (
                          <div key={cls.id} className="bg-bg border border-border p-4 rounded-2xl flex items-center gap-4 relative group hover:border-text-dim transition-colors">
                            <div className="text-xs text-text-dim min-w-[70px] border-r border-border pr-4">
                              {cls.startTime}<br/><span className="text-text-dim/80">{cls.endTime}</span>
                            </div>
                            <div className="flex-1 pr-24">
                              <h3 className="text-[15px] mb-1 font-semibold text-text leading-snug">{cls.title}</h3>
                              <p className="text-xs text-text-dim">{cls.prof} • {cls.location}</p>
                            </div>
                            <span className={`absolute right-4 top-4 text-[10px] font-semibold px-2 py-1 rounded-md border ${cls.tagColor}`}>
                              {cls.tag}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                  {classes.length === 0 && (
                    <p className="text-sm text-text-dim italic text-center py-4">No classes scheduled.</p>
                  )}
                </div>
              </section>
            </div>

            {/* Right Panel */}
            <div className="flex flex-col gap-6">
              
              {/* Tasks Card */}
              <div className="bg-card border border-border rounded-3xl p-5 panel-border flex flex-col">
                <div className="text-sm font-bold text-text border-b border-border pb-3 mb-4">
                  Tasks & Reminders
                </div>
                <ul className="list-none flex flex-col gap-3">
                  {tasks.map(task => (
                    <li key={task.id} className="flex items-start gap-3 text-[13px] text-text cursor-pointer group" onClick={() => toggleTask(task.id)}>
                      <div className={`w-4 h-4 border rounded-[4px] mt-0.5 shrink-0 flex items-center justify-center transition-colors ${task.completed ? 'bg-primary border-primary' : 'border-border group-hover:border-text-dim'}`}>
                        {task.completed && <svg className="w-2.5 h-2.5 text-bg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                      </div>
                      <div className={`${task.completed ? 'line-through text-text-dim' : ''}`}>
                        {task.text}
                        {task.due && <span className="ml-1 text-text-dim"> (Due {task.due})</span>}
                      </div>
                    </li>
                  ))}
                </ul>
                
                <div className="bg-secondary/10 border border-dashed border-secondary/50 p-3 rounded-xl mt-5 text-sm text-text-dim">
                  <strong className="block mb-1 font-semibold text-secondary">🔥 Due: {format(addDays(new Date(), 1), 'MMM dd')}</strong>
                  Calculus Quiz - Limits & Integrals
                </div>
              </div>

              {/* Notes Card */}
              <div className="bg-card border border-border rounded-3xl p-5 panel-border flex-1 flex flex-col">
                <div className="text-sm font-bold text-text border-b border-border pb-3 mb-4">
                  Quick Notes
                </div>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="flex-1 bg-bg border border-border rounded-xl p-3 text-text-dim text-[13px] resize-none w-full focus:outline-none focus:border-text-dim transition-all"
                  placeholder="Type a quick note..."
                />
              </div>
              
            </div>
          </div>
        )}

        {activeTab === 'Task List' && (
          <div className="max-w-2xl mx-auto flex flex-col gap-6">
            <h1 className="text-2xl font-bold mb-4 text-text">Task Database</h1>
            <div className="bg-card p-6 rounded-3xl panel-border">
               <form onSubmit={handleAddTask} className="flex gap-4 mb-6">
                 <input 
                   type="text" 
                   value={newTaskText} 
                   onChange={(e) => setNewTaskText(e.target.value)}
                   className="flex-1 bg-bg border border-border rounded-xl px-4 py-2 text-text text-sm focus:outline-none focus:border-text-dim"
                   placeholder="Enter new task..."
                 />
                 <button type="submit" className="px-6 py-2 bg-primary text-bg font-semibold rounded-xl text-sm hover:brightness-110 shadow-sm">Add Task</button>
               </form>
               
               <ul className="flex flex-col gap-4">
                 {tasks.map(task => (
                    <li key={task.id} className="flex items-start gap-4 text-sm text-text cursor-pointer group bg-bg p-4 rounded-2xl border border-border hover:border-text-dim transition-colors" onClick={() => toggleTask(task.id)}>
                      <div className={`w-5 h-5 border rounded-md shrink-0 flex items-center justify-center transition-colors ${task.completed ? 'bg-primary border-primary' : 'border-border'}`}>
                        {task.completed && <svg className="w-3.5 h-3.5 text-bg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                      </div>
                      <div className={`${task.completed ? 'line-through text-text-dim' : ''}`}>
                        {task.text}
                        {task.due && <span className="ml-2 text-primary font-medium text-xs bg-primary/10 px-2 py-0.5 rounded-md"> (Due {task.due})</span>}
                      </div>
                    </li>
                  ))}
               </ul>
            </div>
          </div>
        )}

        {activeTab === 'My Notes' && (
          <div className="max-w-4xl mx-auto h-full flex flex-col gap-6">
            <h1 className="text-2xl font-bold mb-4 text-text">Memory Core Logs</h1>
            
            <div className="flex flex-col flex-1 bg-card border border-border rounded-3xl overflow-hidden panel-border">
               <div className="flex items-center gap-1 border-b border-border p-3 bg-bg">
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('bold', false); }} className="p-2 hover:bg-card-hover rounded-xl text-text-dim hover:text-text transition-colors" title="Bold">
                    <Bold size={16} />
                  </button>
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('italic', false); }} className="p-2 hover:bg-card-hover rounded-xl text-text-dim hover:text-text transition-colors" title="Italic">
                    <Italic size={16} />
                  </button>
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('underline', false); }} className="p-2 hover:bg-card-hover rounded-xl text-text-dim hover:text-text transition-colors" title="Underline">
                    <Underline size={16} />
                  </button>
                  <div className="w-px h-6 bg-border mx-2"></div>
                  <button onMouseDown={(e) => { e.preventDefault(); document.execCommand('insertUnorderedList', false); }} className="p-2 hover:bg-card-hover rounded-xl text-text-dim hover:text-text transition-colors" title="Bullet List">
                    <ListIcon size={16} />
                  </button>
                  <div className="w-px h-6 bg-border mx-2"></div>
                  <div className="flex items-center gap-2 px-2 text-sm text-text-dim hover:text-text">
                    <Type size={16} />
                    <select 
                       onChange={(e) => document.execCommand('fontName', false, e.target.value)}
                       className="bg-transparent border border-border rounded-md px-2 py-1 text-xs focus:outline-none cursor-pointer"
                    >
                       <option value="Inter">Inter (Sans)</option>
                       <option value="Georgia, serif">Georgia (Serif)</option>
                       <option value="Menlo, monospace">Menlo (Mono)</option>
                    </select>
                  </div>
               </div>
               
               <div 
                 className="flex-1 p-6 text-text text-sm focus:outline-none overflow-y-auto leading-relaxed editable-notes"
                 contentEditable
                 suppressContentEditableWarning={true}
                 onBlur={e => setRichNotes(e.currentTarget.innerHTML)}
                 dangerouslySetInnerHTML={{ __html: richNotes }}
               />
            </div>
          </div>
        )}

        {activeTab === 'Settings' && (
           <div className="max-w-2xl mx-auto flex flex-col gap-6">
            <h1 className="text-2xl font-bold mb-4 text-text">System Configuration</h1>
            <div className="bg-card p-6 rounded-3xl panel-border text-text">
               <div className="flex items-center justify-between py-4 border-b border-border">
                  <div>
                    <h3 className="font-semibold text-base mb-1">Google Calendar Sync</h3>
                    <p className="text-sm text-text-dim">Synchronize your schedule with Google Calendar.</p>
                  </div>
                  <button onClick={syncCalendar} className="px-4 py-2 border border-border text-text text-sm rounded-xl hover:bg-bg font-medium transition-colors">
                    {isSynced ? 'Force Sync' : 'Initialize'}
                  </button>
               </div>
               <div className="flex items-center justify-between py-4">
                  <div>
                    <h3 className="font-semibold text-base mb-1">Visual Protocol</h3>
                    <p className="text-sm text-text-dim">Current mode: Sophisticated Dark</p>
                  </div>
                  <button className="px-4 py-2 bg-bg border border-border text-text-dim text-sm rounded-xl font-medium cursor-not-allowed">
                    Locked
                  </button>
               </div>
            </div>
          </div>
        )}

        {/* Modal for adding a class */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-card p-8 rounded-3xl panel-border w-full max-w-md shadow-2xl">
              <h2 className="text-xl font-bold mb-6 text-text">Add New Class</h2>
              <form onSubmit={handleAddClass} className="flex flex-col gap-4 text-sm">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-text-dim mb-1 font-medium">Day of Week</label>
                    <select required value={newClass.day} onChange={e => setNewClass({...newClass, day: e.target.value})} className="w-full bg-bg border border-border p-2.5 rounded-xl focus:border-primary focus:outline-none text-text transition-colors">
                      {daysOfWeek.map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="block text-text-dim mb-1 font-medium">Class Name</label>
                    <input required type="text" value={newClass.title} onChange={e => setNewClass({...newClass, title: e.target.value})} className="w-full bg-bg border border-border p-2.5 rounded-xl focus:border-primary focus:outline-none text-text transition-colors" />
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-text-dim mb-1 font-medium">Start Time</label>
                    <input required type="text" placeholder="e.g. 09:00 AM" value={newClass.startTime} onChange={e => setNewClass({...newClass, startTime: e.target.value})} className="w-full bg-bg border border-border p-2.5 rounded-xl focus:border-primary focus:outline-none text-text transition-colors" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-text-dim mb-1 font-medium">End Time</label>
                    <input required type="text" placeholder="e.g. 10:30 AM" value={newClass.endTime} onChange={e => setNewClass({...newClass, endTime: e.target.value})} className="w-full bg-bg border border-border p-2.5 rounded-xl focus:border-primary focus:outline-none text-text transition-colors" />
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-text-dim mb-1 font-medium">Professor</label>
                    <input required type="text" value={newClass.prof} onChange={e => setNewClass({...newClass, prof: e.target.value})} className="w-full bg-bg border border-border p-2.5 rounded-xl focus:border-primary focus:outline-none text-text transition-colors" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-text-dim mb-1 font-medium">Room/Location</label>
                    <input required type="text" value={newClass.location} onChange={e => setNewClass({...newClass, location: e.target.value})} className="w-full bg-bg border border-border p-2.5 rounded-xl focus:border-primary focus:outline-none text-text transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-text-dim mb-1 font-medium">Tag (e.g. CS Core)</label>
                  <input required type="text" value={newClass.tag} onChange={e => setNewClass({...newClass, tag: e.target.value})} className="w-full bg-bg border border-border p-2.5 rounded-xl focus:border-primary focus:outline-none text-text transition-colors" />
                </div>
                <div className="flex gap-3 justify-end mt-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2 border border-border text-text-dim hover:text-text rounded-xl font-medium transition-colors">Cancel</button>
                  <button type="submit" className="px-5 py-2 bg-primary text-bg font-semibold rounded-xl hover:brightness-110 shadow-sm transition-all">Add Class</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
