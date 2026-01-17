import { useState } from "react";
import { useLogin } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Shield, User, ChevronLeft, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function Login() {
  const [selectedRole, setSelectedRole] = useState<'student' | 'faculty' | 'warden' | null>(null);
  const [passcode, setPasscode] = useState("");
  const [gender, setGender] = useState<'boy' | 'girl'>('boy');
  const login = useLogin();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    login.mutate({ role: selectedRole, passcode, gender: selectedRole === 'faculty' ? undefined : gender });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -right-[10%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-4xl z-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4 tracking-tight">
            VTU Campus Permission Portal
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Secure and streamlined permission management for students, faculty, and wardens.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!selectedRole ? (
            <motion.div 
              key="role-selection"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {[
                { id: 'student', title: 'Student', icon: User, color: 'text-blue-500', bg: 'bg-blue-50' },
                { id: 'faculty', title: 'Faculty', icon: GraduationCap, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                { id: 'warden', title: 'Warden', icon: Shield, color: 'text-purple-500', bg: 'bg-purple-50' },
              ].map((role) => (
                <Card 
                  key={role.id}
                  className="cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-border/50 group"
                  onClick={() => setSelectedRole(role.id as any)}
                >
                  <CardContent className="p-8 flex flex-col items-center text-center">
                    <div className={`w-20 h-20 rounded-2xl ${role.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <role.icon className={`w-10 h-10 ${role.color}`} />
                    </div>
                    <h3 className="text-xl font-bold font-display mb-2">{role.title} Portal</h3>
                    <p className="text-sm text-muted-foreground">Access your dashboard to manage permissions and requests</p>
                  </CardContent>
                </Card>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="login-form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md mx-auto"
            >
              <Card className="border-border/50 shadow-xl overflow-hidden">
                <CardContent className="p-8">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setSelectedRole(null)} 
                    className="mb-6 -ml-2 text-muted-foreground hover:text-foreground"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Back to Selection
                  </Button>
                  
                  <div className="mb-8 text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      {selectedRole === 'student' && <User className="w-8 h-8 text-primary" />}
                      {selectedRole === 'faculty' && <GraduationCap className="w-8 h-8 text-primary" />}
                      {selectedRole === 'warden' && <Shield className="w-8 h-8 text-primary" />}
                    </div>
                    <h2 className="text-2xl font-bold font-display capitalize mb-1">{selectedRole} Login</h2>
                    <p className="text-sm text-muted-foreground">Please enter your secure passcode</p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-6">
                    {selectedRole !== 'faculty' && (
                      <div className="space-y-3">
                        <Label className="text-sm font-semibold">Select Hostel Category</Label>
                        <RadioGroup 
                          defaultValue="boy" 
                          onValueChange={(v) => setGender(v as 'boy' | 'girl')}
                          className="grid grid-cols-2 gap-4"
                        >
                          <div>
                            <RadioGroupItem value="boy" id="boy" className="peer sr-only" />
                            <Label
                              htmlFor="boy"
                              className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                            >
                              <span className="text-sm font-medium">Boys Hostel</span>
                            </Label>
                          </div>
                          <div>
                            <RadioGroupItem value="girl" id="girl" className="peer sr-only" />
                            <Label
                              htmlFor="girl"
                              className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                            >
                              <span className="text-sm font-medium">Girls Hostel</span>
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="passcode" className="text-sm font-semibold">Secure Passcode</Label>
                      <Input
                        id="passcode"
                        type="password"
                        placeholder="Enter passcode"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        className="h-12 text-lg text-center tracking-widest"
                        autoFocus
                      />
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
                      disabled={login.isPending || !passcode}
                    >
                      {login.isPending ? "Verifying..." : "Access Portal"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
