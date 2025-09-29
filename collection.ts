import { createNft, fetchAllDigitalAsset, mplTokenMetadata } from "@metaplex-foundation/mpl-token-metadata";
import {airdropIfRequired,getExplorerLink,getKeypairFromFile} from "@solana-developers/helpers";
import {createUmi} from "@metaplex-foundation/umi-bundle-defaults";
import {clusterApiUrl, Connection,LAMPORTS_PER_SOL} from "@solana/web3.js";
import { generateSigner, Keypair, percentAmount, UmiPlugin } from "@metaplex-foundation/umi";
import { keypairIdentity as umiKeypairIdentity } from "@metaplex-foundation/umi";

const connection = new Connection(clusterApiUrl("devnet"));
const user = await getKeypairFromFile();
await airdropIfRequired(connection, user.publicKey, 1 * LAMPORTS_PER_SOL, 0.5 * LAMPORTS_PER_SOL);
console.log("Loaded user", user.publicKey.toBase58());
const umi = createUmi(connection.rpcEndpoint);
umi.use(mplTokenMetadata());
const umiUser = umi.eddsa.createKeypairFromSecretKey(user.secretKey);
umi.use(keypairIdentity(umiUser));

function keypairIdentity(umiUser: Keypair): UmiPlugin {
    return umiKeypairIdentity(umiUser);
}

console.log("Set up umi instance for user");
const collectionMint=generateSigner(umi);
const transaction= await createNft(umi,{
    mint:collectionMint,
    name:"My Collection",
    symbol:"MC",
    uri:"https://raw.githubusercontent.com/solana-developers/professional-education/main/labs/sample-nft-collection-offchain-data.json",
    sellerFeeBasisPoints:percentAmount(0),
    isCollection:true,
});
await transaction.sendAndConfirm(umi);
const createdCollectionNft=await fetchAllDigitalAsset(umi, collectionMint.publicKey);
const address = collectionMint.publicKey.toString();
console.log(
  `Created Collection ! Address is ${getExplorerLink(
    "address",
    createdCollectionNft.mint.publicKey,
    "devnet"
  )}`
);