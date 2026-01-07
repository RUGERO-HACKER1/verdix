import { Section } from "@/components/layout/Section";

const About = () => {
    return (
        <Section id="about" className="relative">
            {/* Title */}
            <div className="text-center mb-16 max-w-3xl mx-auto animate-fade-in-up">
                <h2 className="text-4xl md:text-5xl font-bold mb-6">
                    Farming Wisdom Meets{" "}
                    <span className="text-primary">Modern Technology</span> {/* Changed text-green-500 to text-primary */}
                </h2>
                <p className="text-muted-foreground text-lg max-w-3xl mx-auto leading-relaxed"> {/* Changed text-gray-400 to text-muted-foreground */}
                    We're not here to replace your farming knowledge—we're here to enhance it.
                    UmuhinziHub combines generations of agricultural wisdom with cutting-edge
                    technology to help you make better decisions every day.
                </p>
            </div>

            {/* Content */}
            <div className="grid md:grid-cols-2 gap-12 items-stretch">
                {/* Image */}
                <div className="relative group h-full">
                    {/* Kept some custom styling for the glow effect, but replaced hardcoded colors */}
                    <div className="absolute inset-1 bg-primary/10 rounded-2xl blur-xl group-hover:bg-primary/20 transition-all" />
                    <img
                        src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&h=600&fit=crop"
                        alt="Farmer using technology in field"
                        className="relative rounded-2xl w-full h-auto shadow-2xl"
                    />
                </div>

                {/* Text */}
                <div className="animate-fade-in-up h-full">
                    {/* Replaced hardcoded green/dark classes with theme-aware ones */}
                    <div className="bg-secondary/20 backdrop-blur-sm rounded-2xl p-7 lg:p-8 border border-primary/20 hover:border-primary/40 transition-colors h-full flex flex-col justify-center">
                        <h3 className="text-2xl font-bold mb-2 text-foreground">Our Story</h3> {/* Changed text-white to text-foreground */}
                        <p className="text-foreground leading-relaxed mb-2"> {/* Changed text-white to text-foreground */}
                            UmuhinziHub started in 2022 when agronomists and tech developers visited
                            farming communities across Rwanda. Farmers needed reliable, accessible
                            information in their own language.
                        </p>
                        <p className="text-muted-foreground leading-relaxed"> {/* Changed text-gray-100 to text-muted-foreground */}
                            Today, we serve over 12,000 farmers across East Africa with AI-powered
                            insights and local agricultural expertise that works in African soil.
                            Through our mobile-friendly platform, farmers can access real-time weather updates, pest alerts, market prices, and best farming practices — all in their local language.
                        </p>

                    </div>
                </div>
            </div>

            {/* Stats Section */}
            <div className="mt-16">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {/* Applied theme-aware classes to stat cards */}
                    <div className="bg-secondary/20 backdrop-blur-sm rounded-xl p-8 border border-primary/20 text-center">
                        <p className="text-5xl font-bold text-primary mb-2 leading-none">98%</p> {/* Changed text-green-500 to text-primary */}
                        <p className="text-muted-foreground text-sm">Weather prediction accuracy</p> {/* Changed text-gray-400 to text-muted-foreground */}
                    </div>
                    <div className="bg-secondary/20 backdrop-blur-sm rounded-xl p-8 border border-primary/20 text-center">
                        <p className="text-5xl font-bold text-primary mb-2 leading-none">12K+</p>
                        <p className="text-sm text-muted-foreground">Active farmers</p>
                    </div>
                    <div className="bg-secondary/20 backdrop-blur-sm rounded-xl p-8 border border-primary/20 text-center">
                        <p className="text-5xl font-bold text-primary mb-2 leading-none">50+</p>
                        <p className="text-sm text-muted-foreground">Crop types supported</p>
                    </div>
                    <div className="bg-secondary/20 backdrop-blur-sm rounded-xl p-8 border border-primary/20 text-center">
                        <p className="text-5xl font-bold text-primary mb-2 leading-none">24h</p>
                        <p className="text-sm text-muted-foreground">Average response time</p>
                    </div>
                </div>
            </div>
        </Section>
    );
};

export default About;