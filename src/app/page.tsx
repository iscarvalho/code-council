import { Council } from "@/components/council/Council";
import { isRunTokenRequired } from "@/lib/access";
import { configuredProviders, env } from "@/lib/env";

export default function Home() {
  return (
    <Council
      providers={configuredProviders()}
      tokenRequired={isRunTokenRequired(env.RUN_ACCESS_TOKEN, process.env.NODE_ENV === "production")}
    />
  );
}
