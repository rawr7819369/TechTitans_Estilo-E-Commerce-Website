'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Invalid email address."),
  subject: z.string().min(5, "Subject must be at least 5 characters."),
  message: z.string().min(10, "Message must be at least 10 characters."),
});

export default function ContactPage() {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = (data: z.infer<typeof contactSchema>) => {
    console.log(data);
    // Here you would typically send the data to your backend API
    toast({
      title: "Message Sent!",
      description: "Thank you for contacting us. We'll get back to you shortly.",
    });
    form.reset({name: '', email: '', subject: '', message: ''});
  };

  return (
    <div className="container mx-auto max-w-6xl px-4 py-12 sm:py-16 lg:py-20">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-headline font-bold text-foreground sm:text-5xl">
          Contact Us
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Have questions or feedback? We'd love to hear from you. Reach out to us through any of the methods below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Contact Info */}
        <div className="space-y-8">
            <Card className="text-center">
                <CardHeader>
                    <Mail className="mx-auto h-10 w-10 text-primary mb-2" />
                    <CardTitle className='font-headline'>Email Us</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">General Inquiries</p>
                    <a href="mailto:hello@estilo.com" className="font-semibold text-primary hover:underline">hello@estilo.com</a>
                </CardContent>
            </Card>
             <Card className="text-center">
                <CardHeader>
                    <Phone className="mx-auto h-10 w-10 text-primary mb-2" />
                    <CardTitle className='font-headline'>Call Us</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Mon - Fri, 9am - 5pm</p>
                    <a href="tel:+1234567890" className="font-semibold text-primary hover:underline">+1 (234) 567-890</a>
                </CardContent>
            </Card>
             <Card className="text-center">
                <CardHeader>
                    <MapPin className="mx-auto h-10 w-10 text-primary mb-2" />
                    <CardTitle className='font-headline'>Visit Us</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">123 Fashion Ave</p>
                    <p className="font-semibold text-primary">Manila, Philippines</p>
                </CardContent>
            </Card>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Send a Message</CardTitle>
              <CardDescription>Fill out the form and our team will get back to you within 24 hours.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" {...form.register('name')} />
                    {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" {...form.register('email')} />
                    {form.formState.errors.email && <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" {...form.register('subject')} />
                  {form.formState.errors.subject && <p className="text-sm text-destructive">{form.formState.errors.subject.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea id="message" rows={6} {...form.register('message')} />
                  {form.formState.errors.message && <p className="text-sm text-destructive">{form.formState.errors.message.message}</p>}
                </div>
                <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
                   {form.formState.isSubmitting ? 'Sending...' : 'Send Message'}
                   <Send className="ml-2 h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
