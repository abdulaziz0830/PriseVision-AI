import re
from difflib import SequenceMatcher


def compare_titles(source, candidate):
    def normalize(value):
        value = re.sub(r"(\d)\s+(gb|tb)", r"\1\2", value.casefold())
        return " ".join(re.findall(r"\w+", value))
    a, b = normalize(source), normalize(candidate)
    score = SequenceMatcher(None, a, b).ratio()
    for pattern, reason in [(r"\d+(?:gb|tb)", "Xotira hajmi farqli"),
                            (r"\b(?:pro|plus|ultra|max)\b", "Model turi farqli"),
                            (r"\d+", "Model raqami farqli")]:
        left, right = set(re.findall(pattern,a)), set(re.findall(pattern,b))
        if left != right and (pattern.startswith(r"\b") or (left and right)):
            return min(score, .49), reason
    return score, "Nom va raqamli belgilar soliştirildi"
