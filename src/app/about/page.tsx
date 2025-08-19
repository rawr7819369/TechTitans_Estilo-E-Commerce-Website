import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

const teamMembers = [
  { name: 'Cabuso, Joshua', initial: 'CJ' },
  { name: 'De Belen, Kian Sherwin R.', initial: 'DB' },
  { name: 'Bautista, Lord Ivan Johannes', initial: 'BB' },
  { name: 'Mirasol, Jason Clement M.', initial: 'MJ' },
  { name: 'Ramos, Alyza Ann', initial: 'RA' },
];

export default function AboutPage() {
  return (
    <div className="bg-background">
      {/* Hero Section */}
      <section className="relative h-[50vh] w-full flex items-center justify-center text-center text-white bg-secondary">
        <Image
          src="https://placehold.co/1600x600"
          alt="Artisans weaving fabric"
          data-ai-hint="weaving fabric philippines"
          fill
          className="object-cover opacity-30"
        />
        <div className="relative p-4 z-10">
          <h1 className="font-headline text-4xl md:text-6xl font-bold">
            About ESTILO
          </h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl text-white/90">
            Weaving tradition, culture, and modern style into every thread.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto max-w-5xl px-4 py-16 sm:py-24">
        <main className="space-y-16">
          {/* Our Story Section */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="prose prose-lg max-w-none text-muted-foreground">
                <h2 className="text-3xl font-headline font-bold text-foreground mb-4">Our Story</h2>
                <p>
                ESTILO was born from a passion for celebrating the rich tapestry of Filipino culture. We saw the beauty in traditional craftsmanship—the intricate weaves, the vibrant patterns, the stories told in every garment—and envisioned a way to bring it into the modern wardrobe.
                </p>
                <p>
                Our journey began with a simple idea: to create clothing that is not only stylish and contemporary but also deeply rooted in Filipino heritage. We partner with local artisans and communities, ensuring that every piece carries with it a legacy of skill and artistry passed down through generations.
                </p>
            </div>
            <div>
              <Image
                src="https://placehold.co/600x400"
                alt="Colorful Filipino textile patterns"
                data-ai-hint="filipino textile pattern"
                width={600}
                height={400}
                className="rounded-lg shadow-lg"
              />
            </div>
          </section>

          <Separator />

          {/* Our Mission Section */}
           <section className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
             <div className="order-2 md:order-1">
              <Image
                src="https://placehold.co/600x400"
                alt="A fashion designer sketching"
                data-ai-hint="fashion designer sketch"
                width={600}
                height={400}
                className="rounded-lg shadow-lg"
              />
            </div>
            <div className="prose prose-lg max-w-none text-muted-foreground order-1 md:order-2">
                <h2 className="text-3xl font-headline font-bold text-foreground mb-4">Our Mission</h2>
                <p>
                Our mission is to empower local artisans and showcase the beauty of Filipino design to the world. We are committed to ethical production, fair trade, and sustainability. By choosing ESTILO, you are not just buying a piece of clothing; you are supporting a community and helping preserve a vibrant cultural heritage.
                </p>
                <p>
                We believe in fashion that is meaningful, a statement of identity, and a bridge between the past and the future.
                </p>
            </div>
          </section>

           <Separator />
          
          {/* Meet the Team Section */}
          <section className="text-center">
            <h2 className="text-3xl font-headline font-bold text-foreground mb-4">
              Meet the Developers
            </h2>
            <p className="max-w-2xl mx-auto text-lg text-muted-foreground mb-12">
              The passionate individuals who brought this vision to life.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
              {teamMembers.map((member) => (
                <Card key={member.name} className="text-center border-0 shadow-none">
                  <CardContent className="flex flex-col items-center p-4">
                    <Avatar className="h-24 w-24 mb-4">
                      <AvatarImage src={`https://i.pravatar.cc/150?u=${member.name}`} alt={member.name} />
                      <AvatarFallback>{member.initial}</AvatarFallback>
                    </Avatar>
                    <p className="font-semibold text-foreground">{member.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}