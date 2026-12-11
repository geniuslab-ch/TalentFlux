// Injecte du CSS brut. Avec <style>{css}</style>, React échappe les apostrophes et « > » côté
// serveur alors que le navigateur ne décode pas les entités dans <style> : erreur d'hydratation
// (React #418/#423/#425). dangerouslySetInnerHTML évite l'échappement.
export default function InlineStyle({ children }: { children: string }) {
  return <style dangerouslySetInnerHTML={{ __html: children }} />;
}
