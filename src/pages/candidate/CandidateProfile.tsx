import {useEffect,useState} from "react"; 
import Navbar from "../../components/Navbar"; 
import api from "../../services/api"; 
import {useAuth} from "../../context/AuthContext";

export default function CandidateProfile(){
  const {user, refreshUser} = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [experience, setExperience] = useState("");
  const [skills, setSkills] = useState("");
  const [resume, setResume] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(()=>{
    if(user){
      const u = user as any;
      setName(u.name || "");
      setPhone(u.phone || "");
      setLocation(u.location || "");
      setExperience(u.experience || "");
      setSkills((u.skills || []).join(", "));
      setResume(u.resume || "");
    }
  },[user]);

  const save = async(e: React.FormEvent)=>{
    e.preventDefault();
    if(!user)return;
    try{
      await api.patch(`/users/${user.id}`,{
        name,
        phone,
        location,
        experience,
        resume,
        skills: skills.split(",").map(x=>x.trim()).filter(Boolean)
      });
      await refreshUser();
      setMsg("Profile updated successfully.");
    }catch{
      setMsg("Update failed.");
    }
  };

  return (
    <>
      <Navbar/>
      <main className="mx-auto max-w-3xl px-5 py-10">
        <h1 className="text-3xl font-bold">Candidate Profile</h1>
        <form onSubmit={save} className="mt-6 space-y-4 rounded-xl bg-white p-7 shadow">
          {msg && <p className="rounded bg-green-50 p-3 text-green-700">{msg}</p>}
          {[
            ["Name", name, setName],
            ["Phone", phone, setPhone],
            ["Location", location, setLocation],
            ["Experience", experience, setExperience],
            ["Skills", skills, setSkills],
            ["Resume", resume, setResume]
          ].map(([label, value, setter]) => (
            <label key={String(label)} className="block">
              <span className="text-sm font-semibold">{String(label)}</span>
              <input 
                value={String(value)} 
                onChange={e => (setter as (v: string) => void)(e.target.value)} 
                className="mt-1 w-full rounded-lg border p-3"
              />
            </label>
          ))}
          <button className="rounded-lg bg-blue-600 px-6 py-3 font-bold text-white">Save Profile</button>
        </form>
      </main>
    </>
  );
}