import {
  Users,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  FlaskConical,
  Megaphone,
  BookOpen,
  Building2,
  TrendingUp,
  Target,
  Heart,
  Award,
  Activity,
  BarChart3,
  Globe,
  Shield,
  Zap,
  Link,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Users,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  FlaskConical,
  Megaphone,
  BookOpen,
  Building2,
  TrendingUp,
  Target,
  Heart,
  Award,
  Activity,
  BarChart3,
  Globe,
  Shield,
  Zap,
  Link,
};

export function getIcon(name?: string): LucideIcon | null {
  if (!name) return null;
  return ICON_MAP[name] ?? null;
}

export default ICON_MAP;
