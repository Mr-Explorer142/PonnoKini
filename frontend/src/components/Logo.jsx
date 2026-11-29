import useIsDark from "@/hooks/useIsDark";

const LIGHT_LOGO = "/ponnokini-logo-light.svg";
const DARK_LOGO = "/ponnokini-logo-dark.svg";

export default function Logo({ className = "h-9 w-auto" }) {
    const isDark = useIsDark();

    return (
        <img
            src={isDark ? DARK_LOGO : LIGHT_LOGO}
            alt="PonnoKini"
            width={365}
            height={80}
            className={className}
        />
    );
}
