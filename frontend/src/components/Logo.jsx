import useIsDark from "@/hooks/useIsDark";

const LIGHT_LOGO = "/ponnokini-logo-light.svg";
const DARK_LOGO = "/ponnokini-logo-dark.svg";

export default function Logo({
    className = "block h-9 w-auto max-w-full object-contain",
    inverse = false,
}) {
    const isDark = useIsDark();
    const useDarkLogo = inverse || isDark;

    return (
        <img
            src={useDarkLogo ? DARK_LOGO : LIGHT_LOGO}
            alt="PonnoKini"
            width={365}
            height={80}
            className={className}
        />
    );
}
