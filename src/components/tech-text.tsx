// CSS uppercase, Türkçe sayfada "Swift"i "SWİFT" yapar. İçinde "i" geçen teknoloji
// adları İngilizce işaretlenir; kalan Türkçe kelimelerin İ'si korunur.
const TECH_NAMES = /(\b(?:SwiftUI|SwiftData|Swift|UIKit|VisionKit|CryptoKit|StoreKit|GitHub)\b)/;

export function TechText({ children }: { children: string }) {
  // Yakalama grubu sayesinde tek sıradaki parçalar her zaman teknoloji adıdır
  return children.split(TECH_NAMES).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} lang="en">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
