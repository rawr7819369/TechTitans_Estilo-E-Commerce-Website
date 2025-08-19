import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function AccountPage() {
  // In a real app, you'd fetch the user's data.
  const user = {
    name: "Juan dela Cruz",
    email: "juan.delacruz@example.com",
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-headline font-bold text-foreground">My Account</h1>
      <p className="mt-2 text-muted-foreground">Manage your profile and account settings.</p>
      <Separator className="my-8" />
      <div className="space-y-8">
        <div>
          <h2 className="text-xl font-semibold">Profile Information</h2>
          <form className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" defaultValue={user.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" defaultValue={user.email} />
            </div>
            <Button type="submit">Update Profile</Button>
          </form>
        </div>
        <Separator />
        <div>
          <h2 className="text-xl font-semibold">Change Password</h2>
          <form className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input id="current-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input id="new-password" type="password" />
            </div>
             <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input id="confirm-password" type="password" />
            </div>
            <Button type="submit">Change Password</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
