import {
  createPublicClient,
  formatEther,
  webSocket,
  publicActions,
  parseAbiItem,
} from "viem";
import { foundry } from "viem/chains";
import dotenv from "dotenv";

dotenv.config();

const NFTMARKET_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

const main = async () => {
  const publicClient = createPublicClient({
    chain: foundry,
    transport: webSocket(process.env.RPC_URL!),
  }).extend(publicActions);

  console.log("开始监听 NFTMarket 上架和买卖事件...");

  // ✅ 正确的 NFTListed 事件
  const nftListedEvent = parseAbiItem(
    "event NFTListed(uint256 indexed tokenId, address indexed seller, uint256 price)"
  );

  const unwatch_list = publicClient.watchEvent({
    address: NFTMARKET_ADDRESS,
    event: nftListedEvent,
    onLogs: (logs) => {
      logs.forEach((log) => {
        console.log("\n检测到新的上架事件:");
        console.log(`tokenId: ${log.args.tokenId}`);
        console.log(`卖家: ${log.args.seller}`);
        console.log(`价格: ${formatEther(log.args.price as bigint)}`);
        console.log(`交易哈希: ${log.transactionHash}`);
        console.log(`区块号: ${log.blockNumber}`);
      });
    },
  });

  // ✅ 修正后的 NFTSold 事件（4 个参数，3 个 indexed）
  const nftSoldEvent = parseAbiItem(
    "event NFTSold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price)"
  );

  const unwatch_buy = publicClient.watchEvent({
    address: NFTMARKET_ADDRESS,
    event: nftSoldEvent,
    onLogs: (logs) => {
      logs.forEach((log) => {
        console.log("\n检测到新的买卖事件:");
        console.log(`tokenId: ${log.args.tokenId}`);
        console.log(`卖家: ${log.args.seller}`);
        console.log(`买家: ${log.args.buyer}`);
        console.log(`价格: ${formatEther(log.args.price as bigint)}`);
        console.log(`交易哈希: ${log.transactionHash}`);
        console.log(`区块号: ${log.blockNumber}`);
      });
    },
  });

  process.on("SIGINT", () => {
    console.log("\n停止监听...");
    unwatch_list();
    unwatch_buy();
    process.exit();
  });
};

main().catch((error) => {
  console.error("发生错误:", error);
  process.exit(1);
});
