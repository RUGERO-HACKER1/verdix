import { MapPin, Phone, Mail } from "lucide-react";
import { Section } from "@/components/layout/Section";
import contactImage from "@/assets/contact-image.jpg";

const ContactInfo = () => {
  return (
    <Section background="secondary">
      <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Contact Details */}
          <div className="space-y-8 animate-fade-in-up">
            <h3 className="text-3xl font-bold">Get In Touch</h3>
            <p className="text-muted-foreground leading-relaxed">
              Visit our office, give us a call, or send an email. We're here Monday through 
              Saturday, ready to help you grow your farm with confidence.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">+250 788 999 888</p>
                  <p className="text-muted-foreground text-sm">
                    Mon-Sat, 7am to 7pm (EAT)
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Free calls for farmers
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">support@umuhihub.rw</p>
                  <p className="text-muted-foreground text-sm">
                    We respond within 24 hours
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Available in Kinyarwanda, English & French
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">KN 78 St, Kimihurura</p>
                  <p className="text-muted-foreground text-sm">
                    Kigali, Rwanda
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Open Mon-Fri, 8am-5pm
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Image */}
          <div className="relative group">
            <div className="absolute inset-0 bg-primary/10 rounded-2xl blur-xl group-hover:bg-primary/20 transition-all" />
            <img
              src={contactImage}
              alt="Contact us"
              className="relative rounded-2xl w-full h-auto shadow-glow"
            />
          </div>
        </div>
    </Section>
  );
};

export default ContactInfo;
