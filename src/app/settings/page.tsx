import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Settings, Bell, UserCircle, Shield } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function SettingsPage() {
  return (
    <div className="flex-1 flex flex-col h-screen">
      <header className="p-4 border-b flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="icon">
            <Link href="/"><ArrowLeft /></Link>
          </Button>
          <h1 className="text-xl font-semibold">Settings</h1>
        </div>
      </header>
      <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="max-w-3xl mx-auto space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Bell /> Notifications</CardTitle>
                    <CardDescription>Manage how you receive notifications from OrchestrAI.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="email-notifications" className="font-normal">Email Notifications</Label>
                        <Switch id="email-notifications" defaultChecked />
                    </div>
                     <Separator />
                     <div className="flex items-center justify-between">
                        <Label htmlFor="slack-notifications" className="font-normal">Slack Notifications</Label>
                        <Switch id="slack-notifications" defaultChecked />
                    </div>
                     <Separator />
                    <div className="flex items-center justify-between">
                        <Label htmlFor="push-notifications" className="font-normal">Push Notifications</Label>
                        <Switch id="push-notifications" />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><UserCircle /> Profile</CardTitle>
                    <CardDescription>Manage your public profile and account details.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button>Edit Profile</Button>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Shield /> Security</CardTitle>
                    <CardDescription>Manage your account security settings.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <Button>Change Password</Button>
                     <p className="text-sm text-muted-foreground">Last changed on {new Date().toLocaleDateString()}</p>
                </CardContent>
            </Card>

        </div>
      </div>
    </div>
  );
}
